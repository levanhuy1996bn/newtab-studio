import assert from 'node:assert/strict'
import test from 'node:test'
import { cloudFingerprint, cloudSnapshot, cloudThemeDesignStatus, cloudValue, outgoingCloudChanges,
  shortcutGroupsWidgetId, syncableTheme, validCloudResponse } from '../src/cloudModel.js'
import { defaultLinksId, defaultWidgetId } from '../src/studioData.js'

const uploaded = 'asset:11111111-1111-4111-8111-111111111111'
const bundled = 'bundled:forest-road'
const note = { id: 'note-one', type: 'widget', props: { kind: 'notes' } }
const picture = { id: 'picture-one', type: 'image', props: { assetId: uploaded } }

test('only themes with bundled images or no image and their widget data are eligible', () => {
  const theme = { id: 'forest-hour', background: { type: 'image', assetId: bundled }, canvas: { layers: [note] } }
  assert.equal(syncableTheme(theme), true)
  for (const localTheme of [
    { ...theme, background: { type: 'image', assetId: uploaded } },
    { ...theme, background: { type: 'slideshow', assetIds: [bundled, uploaded] } },
    { ...theme, canvas: { layers: [note, picture] } },
  ]) {
    const state = cloudSnapshot({
      themes: new Map([[theme.id, localTheme]]),
      widgets: new Map([[note.id, { id: note.id, kind: 'notes', value: { text: 'Local note' } }]]),
      selection: { version: 1, themeId: theme.id },
    })
    assert.equal(syncableTheme(localTheme), false)
    assert.equal(cloudValue('theme:' + theme.id, localTheme), undefined)
    assert.deepEqual([...state.blocked].sort(), ['notes:note-one', 'selection', 'theme:forest-hour'])
    assert.deepEqual(outgoingCloudChanges(state, { 'theme:forest-hour': { revision: 4, fingerprint: 'old' } }), [])
  }
})

test('saved Quick Links sync independently of the browser history view', () => {
  const id = defaultWidgetId(defaultLinksId, 'forest-hour')
  const snapshot = cloudSnapshot({
    themes: new Map(), selection: null,
    widgets: new Map([[id, { id, kind: 'links', value: { source: 'frequent', links: [{ url: 'https://example.org/', label: 'Example' }] } }]]),
  })
  const [change] = outgoingCloudChanges(snapshot, {})
  assert.deepEqual(change, { key: 'links:' + id, revision: 0, value: { links: [{ url: 'https://example.org/', label: 'Example' }] } })
  assert.deepEqual(outgoingCloudChanges(snapshot, { [change.key]: { revision: 1, fingerprint: cloudFingerprint(change.value) } }), [])
})

test('shortcut groups sync even when the default group uses canvas links, with local selection omitted', () => {
  const id = defaultWidgetId(defaultLinksId, 'forest-hour')
  const groups = [{ id: 'work', name: 'Work', links: [{ url: 'https://team.example/', label: 'Team' }] }]
  const value = { source: 'manual', links: null, groups, activeGroupId: 'work' }
  const snapshot = (settings) => cloudSnapshot({
    themes: new Map(), selection: null, widgets: new Map([[id, { id, kind: 'links', value: settings }]]),
  })
  const [change, ...rest] = outgoingCloudChanges(snapshot(value), {})
  assert.deepEqual(rest, [])
  assert.deepEqual(change.value, { groups })
  assert.equal(shortcutGroupsWidgetId(change.key), id)
  assert.equal(shortcutGroupsWidgetId('links:' + id), null)
  assert.equal(cloudValue(change.key, { links: [] }), undefined)
  assert.equal(validCloudResponse({ cursor: 1, records: [{ ...change, revision: 1 }] }, 0), true)
  assert.deepEqual(outgoingCloudChanges(snapshot({ ...value, source: 'recent', activeGroupId: undefined }), {
    [change.key]: { revision: 1, fingerprint: cloudFingerprint({ groups }) },
  }), [])
  assert.deepEqual(outgoingCloudChanges(snapshot({ ...value, links: [] }), {
    [change.key]: { revision: 1, fingerprint: cloudFingerprint({ groups }) },
  }), [{ key: 'links:' + id, revision: 0, value: { links: [] } }])
})

test('outgoing diffs carry the known revision and pause conflicted records', () => {
  const snapshot = { values: new Map([['notes:first', { text: 'Edited' }]]), blocked: new Set() }
  const entries = {
    'notes:first': { revision: 3, fingerprint: cloudFingerprint({ text: 'Old' }), conflict: { value: { text: 'Other edit' } } },
    'notes:deleted': { revision: 4, fingerprint: cloudFingerprint({ text: 'Removed' }) },
  }
  assert.deepEqual(outgoingCloudChanges(snapshot, entries), [{ key: 'notes:deleted', revision: 4, value: null }])
  assert.equal(validCloudResponse({ cursor: 5, records: [{ key: 'notes:deleted', revision: 5, value: null }] }, 4), true)
  assert.equal(validCloudResponse({ cursor: 5, records: [{ key: '__proto__', revision: 5, value: null }] }, 4), false)
})

test('an active selection with an older unconfirmed revision is submitted once for acknowledgment', () => {
  const value = cloudValue('selection', { version: 1, themeId: 'forest-hour' })
  const snapshot = { values: new Map([['selection', value]]), blocked: new Set() }
  const entry = { revision: 4, fingerprint: cloudFingerprint(value) }
  assert.deepEqual(outgoingCloudChanges(snapshot, { selection: entry }), [{ key: 'selection', revision: 4, value }])
  assert.deepEqual(outgoingCloudChanges(snapshot, { selection: { ...entry, confirmed: true } }), [])
})

test('a saved widget layout is confirmed independently of the active selection and moves become pending', () => {
  const id = 'dune-walk'
  const key = 'theme:' + id
  const layer = { ...note, x: 120, y: 160, width: 300, height: 200, hidden: true }
  const theme = { id, canvas: { layers: [layer], widgetLayout: { mode: 'auto', order: [note.id] } } }
  const snapshot = cloudSnapshot({ themes: new Map([[id, theme]]), widgets: new Map(), selection: null })
  const [change] = outgoingCloudChanges(snapshot, {})
  assert.equal(change.key, key)
  assert.deepEqual(change.value.canvas.widgetLayout, theme.canvas.widgetLayout)
  for (const field of ['x', 'y', 'width', 'height', 'hidden']) {
    assert.equal(change.value.canvas.layers[0][field], layer[field])
  }
  const entries = { [key]: { revision: 2, fingerprint: cloudFingerprint(change.value) } }
  assert.deepEqual(cloudThemeDesignStatus([theme], {}).pending.map((item) => item.id), [id])
  assert.deepEqual(cloudThemeDesignStatus([theme], entries).synced.map((item) => item.id), [id])
  const moved = { ...theme, canvas: { layers: [{ ...layer, x: 180 }] } }
  assert.deepEqual(cloudThemeDesignStatus([moved], entries).pending.map((item) => item.id), [id])
  const local = { ...theme, background: { type: 'image', assetId: uploaded } }
  assert.deepEqual(cloudThemeDesignStatus([local], entries), { synced: [], pending: [] })
  assert.deepEqual(cloudThemeDesignStatus([moved], { [key]: { ...entries[key], conflict: {} } }), { synced: [], pending: [] })
})
