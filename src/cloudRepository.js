import { cloudFingerprint, cloudSnapshot, cloudThemeDesignStatus, cloudValue, shortcutGroupsWidgetId } from './cloudModel.js'
import { defaultWorkspaceId, isCustomThemeId } from './studioData.js'
import { publish, result, transaction } from './studioRepository.js'
import { readWidgetData } from './widgetModel.js'

const tables = ['cloudSync', 'themes', 'widgetData', 'studioSettings']
const selectionId = 'activeTheme'

function emptyState(userId) {
  return { id: userId, cursor: 0, entries: {}, checkedAt: 0 }
}

async function readWork(store, userId) {
  const [state, themes, widgets, selection] = await Promise.all([
    result(store('cloudSync').get(userId)), result(store('themes').getAll()),
    result(store('widgetData').getAll()), result(store('studioSettings').get(selectionId)),
  ])
  return {
    state: state ?? emptyState(userId), selection,
    themes: new Map(themes.map((theme) => [theme.id, theme])),
    widgets: new Map(widgets.map((widget) => [widget.id, widget])),
  }
}

export function bindCloudAccount(userId) {
  return transaction(['cloudSync'], 'readwrite', async (store) => {
    const state = store('cloudSync')
    const owner = await result(state.get('owner'))
    if (owner) return owner.userId === userId
    await result(state.put({ id: 'owner', userId }))
    return true
  })
}

export function readCloudSyncOwner() {
  return transaction(['cloudSync'], 'readonly', async (store) => {
    const owner = await result(store('cloudSync').get('owner'))
    return owner?.userId ?? null
  })
}

export function loadCloudWork(userId) {
  return transaction(tables, 'readonly', async (store) => {
    const { state, ...local } = await readWork(store, userId)
    return { state, snapshot: cloudSnapshot(local) }
  })
}

export function cloudStatus(userId) {
  return transaction(['cloudSync', 'studioSettings', 'themes'], 'readonly', async (store) => {
    const [saved, selection, themes] = await Promise.all([
      result(store('cloudSync').get(userId)), result(store('studioSettings').get(selectionId)),
      result(store('themes').getAll()),
    ])
    const state = saved ?? emptyState(userId)
    const value = cloudValue('selection', selection)
    const entry = state.entries.selection
    return {
      syncedAt: state.checkedAt,
      syncedThemeId: value && entry?.confirmed && !entry.conflict && cloudFingerprint(value) === entry.fingerprint
        ? value.themeId : null,
      themeDesigns: cloudThemeDesignStatus(themes, state.entries),
      conflicts: Object.entries(state.entries).filter(([, entry]) => entry.conflict)
        .map(([key, entry]) => ({ key, title: entry.conflict.title,
          note: key.startsWith('notes:') ? entry.conflict.value?.text : undefined })),
    }
  })
}

async function writeValue(store, local, key, value) {
  if (key === 'selection') {
    if (value && isCustomThemeId(value.themeId) && !local.themes.has(value.themeId)) return false
    if (value) await result(store('studioSettings').put({ ...value, id: selectionId }))
    else await result(store('studioSettings').delete(selectionId))
    local.selection = value
    return true
  }
  const separator = key.indexOf(':')
  const kind = key.slice(0, separator)
  const groupsId = shortcutGroupsWidgetId(key)
  const id = groupsId ?? key.slice(separator + 1)
  if (kind === 'theme') {
    if (value) {
      const workspace = local.themes.get(id)?.workspaceId ?? defaultWorkspaceId
      const theme = { ...value, updatedAt: Date.now(), ...(isCustomThemeId(id) && { workspaceId: workspace }) }
      if (theme.canvas === null) delete theme.canvas
      await result(store('themes').put(theme))
      local.themes.set(id, theme)
    } else {
      await result(store('themes').delete(id))
      local.themes.delete(id)
      if (local.selection?.themeId === id && isCustomThemeId(id)) {
        await result(store('studioSettings').delete(selectionId))
        local.selection = null
      }
    }
    return true
  }
  if (kind !== 'notes' && kind !== 'links') return false
  let next = value
  if (kind === 'links') {
    const current = readWidgetData('links', local.widgets.get(id)?.value)
    const change = groupsId ? { groups: value?.groups } : { links: value?.links }
    next = readWidgetData('links', { ...current, ...change })
    if (next.links === null && !next.groups && next.source === 'manual') next = null
  }
  const record = next && { id, kind, value: next }
  if (record) {
    await result(store('widgetData').put(record))
    local.widgets.set(id, record)
  } else {
    await result(store('widgetData').delete(id))
    local.widgets.delete(id)
  }
  return true
}

const isWidgetKey = (key) => key.startsWith('notes:') || key.startsWith('links:')
const blockedSelection = (snapshot, key, value) =>
  key === 'selection' && value && snapshot.blocked.has('theme:' + value.themeId)
const sortCloudRows = (rows) => [
  ...rows.filter(({ key }) => key.startsWith('theme:')),
  ...rows.filter(({ key }) => !key.startsWith('theme:')),
]

function titleFor(key, snapshot, own, cloud) {
  if (key.startsWith('theme:')) return own?.name || cloud?.name || key.slice(6)
  return snapshot.owners.get(key) ?? ''
}

export async function applyCloudWork(userId, before, response) {
  await transaction(tables, 'readwrite', async (store) => {
    const { state, ...local } = await readWork(store, userId)
    let current = cloudSnapshot(local)
    const entries = { ...state.entries }
    let rebuild = false
    for (const row of sortCloudRows(response.records)) {
      const { key, revision } = row
      const value = cloudValue(key, row.value)
      if (value === undefined) continue
      if (rebuild && !key.startsWith('theme:')) {
        current = cloudSnapshot(local)
        rebuild = false
      }
      const own = current.values.get(key) ?? null
      const fingerprint = cloudFingerprint(own)
      const received = cloudFingerprint(value)
      const sent = cloudFingerprint(before.snapshot.values.get(key) ?? null)
      const previous = entries[key]
      if (current.blocked.has(key) || blockedSelection(current, key, value) || (isWidgetKey(key) && !current.eligible.has(key))) {
        entries[key] = { revision, fingerprint: key === 'selection' ? received : fingerprint }
        continue
      }
      const localChanged = sent !== (previous?.fingerprint ?? null) || fingerprint !== sent
      if (received !== fingerprint && received !== sent && (previous?.conflict || localChanged)) {
        entries[key] = { revision, fingerprint: received, conflict: { value, title: titleFor(key, current, own, value) } }
        continue
      }
      if (received !== fingerprint && fingerprint === sent) {
        if (!await writeValue(store, local, key, value)) {
          entries[key] = { revision, fingerprint: key === 'selection' ? received : fingerprint }
          continue
        }
        rebuild ||= key.startsWith('theme:')
      }
      entries[key] = { revision, fingerprint: received, ...(key === 'selection' && { confirmed: true }) }
    }
    await result(store('cloudSync').put({ ...state, cursor: response.cursor, checkedAt: Date.now(), entries }))
  })
  if (response.records.length) publish('cloud')
  publish('cloudStatus')
}

export async function resolveCloudConflict(userId, key, useCloud) {
  const resolved = await transaction(tables, 'readwrite', async (store) => {
    const { state, ...local } = await readWork(store, userId)
    const entry = state.entries[key]
    if (!entry?.conflict) return true
    const snapshot = cloudSnapshot(local)
    if (snapshot.blocked.has(key) || (useCloud && blockedSelection(snapshot, key, entry.conflict.value))
      || (isWidgetKey(key) && !snapshot.eligible.has(key))) return
    if (useCloud && !await writeValue(store, local, key, entry.conflict.value)) return
    state.entries[key] = { revision: entry.revision, fingerprint: entry.fingerprint,
      ...(key === 'selection' && { confirmed: useCloud }) }
    await result(store('cloudSync').put(state))
    return true
  })
  if (resolved) {
    publish('cloud')
    publish('cloudStatus')
  }
  return Boolean(resolved)
}
