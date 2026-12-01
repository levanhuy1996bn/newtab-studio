import assert from 'node:assert/strict'
import test from 'node:test'
import { readTransfer } from '../src/studioTransfer.js'
import { remapDesign, themeRecord } from '../src/studioData.js'
import { personalLayoutCanvas } from '../src/widgetLayouts.js'

const theme = { id: 'theme:test', schemaVersion: 6, name: 'My theme', presetId: 'forest-hour', canvas: { layers: [] } }
const manifest = { format: 'newtab-studio.theme', schemaVersion: 1, themes: [theme], assets: [] }
const parse = (data) => readTransfer(new Blob([JSON.stringify(data)]), 'Imported')
const backup = { ...manifest, format: 'newtab-studio.backup', workspaces: [], drafts: [], widgets: [], preferences: {} }

test('portable themes validate versions, duplicate IDs and missing images', async () => {
  const data = await parse(manifest)
  assert.equal(data.themes[0].name, 'My theme')
  assert.equal(data.full, false)
  await assert.rejects(parse({ ...manifest, schemaVersion: 2 }), { code: 'phaseInvalidFile' })
  await assert.rejects(parse({ ...backup, themes: [theme, theme] }), { code: 'phaseInvalidFile' })
  await assert.rejects(parse({ ...manifest, themes: [{ ...theme, background: { type: 'image', assetId: 'asset:missing' } }] }),
    { code: 'missingImage' })
  await assert.rejects(parse({ ...backup, active: { version: 1, themeId: 'theme:missing' } }), { code: 'phaseInvalidFile' })
})

test('legacy layouts and preset records migrate with their design intact', async () => {
  const data = await parse({ format: 'newtab-studio.layout', schemaVersion: 1, themeId: 'forest-hour',
    background: { type: 'solid', color: '#ABCDEF' }, canvas: { layers: [] } })
  assert.equal(data.themes[0].presetId, 'forest-hour')
  assert.deepEqual(data.themes[0].background, { type: 'solid', color: '#abcdef' })
  assert.deepEqual(themeRecord({ id: 'forest-hour', schemaVersion: 1 }).canvas, { layers: [] })
  assert.equal(themeRecord({ id: 'forest-hour', schemaVersion: 1 }).background, null)
})

test('merge remaps canvas picture and widget order references', () => {
  const design = {
    background: { type: 'slideshow', assetIds: ['asset:a', 'bundled:forest-road'] },
    canvas: {
      layers: [{ id: 'image', type: 'image', props: { assetId: 'asset:a' } }, { id: 'notes', type: 'widget' }],
      widgetLayout: { mode: 'auto', order: ['notes'] },
    },
  }
  const merged = remapDesign(design, new Map([['asset:a', 'asset:b']]), new Map([['notes', 'new-notes']]))
  assert.deepEqual(merged.background.assetIds, ['asset:b', 'bundled:forest-road'])
  assert.equal(merged.canvas.layers[0].props.assetId, 'asset:b')
  assert.equal(merged.canvas.layers[1].id, 'new-notes')
  assert.deepEqual(merged.canvas.widgetLayout.order, ['new-notes'])
  assert.equal(design.canvas.layers[0].props.assetId, 'asset:a')
})

test('older backups can restore active widgets alongside discarded minute timers', async () => {
  const kinds = ['notes', 'pomodoro', 'countdown']
  const data = await parse({
    ...backup,
    themes: [{ ...theme, canvas: { layers: kinds.map((kind) => ({ id: kind, type: 'widget', props: { kind } })) } }],
    widgets: kinds.map((kind) => ({ id: kind, kind, value: { text: 'Saved note', deadline: 1000 } })),
  })
  assert.deepEqual(data.themes[0].canvas.layers.map(({ id }) => id), ['notes'])
  assert.deepEqual(data.widgets, [{ id: 'notes', kind: 'notes', value: { text: 'Saved note' } }])
  assert.deepEqual(data.personalLayouts, [])
})

test('backup layouts preserve geometry and widget order without carrying personal widget settings', async () => {
  const overrides = { base: '#203225', accent: '#D6CF8B', text: '#F9F6E9' }
  const data = await parse({ ...backup, themes: [{ ...theme, overrides }],
    personalLayouts: [{ id: 'layout:desk', name: 'Desk', canvas: {
      layers: [
        { id: 'countdown', type: 'widget', x: 240, width: 280,
          props: { kind: 'eventCountdown', config: { title: 'Birthday', date: '2030-01-20', appearance: 'ring' } } },
        { id: 'links', type: 'widget', props: { kind: 'links', config: { links: [{ url: 'https://private.invalid' }] } } },
        { id: 'picture', type: 'image', props: { assetId: 'asset:private-photo' } },
      ],
      widgetLayout: { mode: 'auto', order: ['links', 'picture', 'countdown'] },
    } }],
  })
  assert.equal(data.themes[0].overrides.text, '#f9f6e9')
  const layout = data.personalLayouts[0].canvas
  assert.deepEqual(layout.widgetLayout, { mode: 'auto', order: ['links', 'countdown'] })
  const cloned = personalLayoutCanvas(layout, true)
  const [countdown, links] = cloned.layers
  assert.equal(cloned.layers.length, 2)
  assert.deepEqual(cloned.widgetLayout.order, [links.id, countdown.id])
  assert.notEqual(countdown.id, 'countdown')
  assert.equal(countdown.x, 240)
  assert.equal(countdown.width, 280)
  assert.equal(countdown.props.config.title, '')
  assert.equal(countdown.props.config.date, '')
  assert.equal(countdown.props.config.appearance, 'ring')
  assert.equal(links.props.config.links[0].label, 'YouTube')
  assert.ok(links.props.config.links.every(({ url }) => !url.includes('private.invalid')))
})

test('backups keep editor palette drafts with the other theme draft parts', async () => {
  const data = await parse({ ...backup, drafts: [
    { id: theme.id + '|background', themeId: theme.id, part: 'background', value: { type: 'solid', color: '#223344' } },
    { id: theme.id + '|overrides', themeId: theme.id, part: 'overrides',
      value: { base: '#223344', accent: '#FFDDCC', text: '#FFFFFF' } },
  ] })
  assert.deepEqual(data.drafts.map(({ part, value }) => [part, value]), [
    ['background', { type: 'solid', color: '#223344' }],
    ['overrides', { base: '#223344', accent: '#ffddcc', text: '#ffffff' }],
  ])
})
