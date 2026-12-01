import { assetReferences, defaultLinksId, defaultWidgetId, isCustomThemeId, isThemeId,
  readDesign, readPalette, readThemeCanvas, themeRecord } from './studioData.js'
import { themesById } from './themeCatalog.js'
import { readWidgetData } from './widgetModel.js'

const recordKey = /^(selection|theme:[\w-]+(?::[\w-]+)?|(?:notes|links):[\w-]+)$/
const groupsRecord = /^links:([\w-]{65})-groups-(\d{1,2})$/

// Canvas IDs end at 64 characters. Use a distinct key in the existing links namespace
// so a build without groups keeps syncing the default list without overwriting group data.
const groupsKey = (id) => `links:${id.padEnd(65, '-')}-groups-${id.length}`

export function shortcutGroupsWidgetId(key) {
  const match = groupsRecord.exec(key)
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 64) return null
  const id = match[1].slice(0, Number(match[2]))
  return groupsKey(id) === key ? id : null
}

export function cloudFingerprint(value) {
  return value == null ? null : JSON.stringify(value, (_key, entry) =>
    entry && typeof entry === 'object' && !Array.isArray(entry)
      ? Object.fromEntries(Object.keys(entry).sort().map((key) => [key, entry[key]]))
      : entry)
}

export function syncableTheme(theme) {
  return isThemeId(theme?.id) && assetReferences(readDesign(theme)).length === 0
}

function themeValue(theme) {
  const canonical = themeRecord(theme)
  if (!canonical || (isCustomThemeId(theme.id) && !canonical.name)) return null
  const { updatedAt, workspaceId, ...value } = canonical
  return { ...value, canvas: theme.canvas == null ? null : value.canvas }
}

export function cloudThemeDesignStatus(themes, entries) {
  const synced = []
  const pending = []
  for (const theme of themes) {
    if (!syncableTheme(theme)) continue
    const design = themeValue(theme)
    const entry = entries['theme:' + theme.id]
    if (!design || entry?.conflict) continue
    const item = { id: theme.id, name: design.name }
    if (entry?.revision > 0 && entry.fingerprint === cloudFingerprint(design)) synced.push(item)
    else pending.push(item)
  }
  return { synced, pending }
}

export function cloudValue(key, value) {
  if (value === null) return null
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  if (key === 'selection') {
    return isThemeId(value.themeId) && value.version === 1
      ? { version: 1, themeId: value.themeId, overrides: readPalette(value.overrides), useBackground: value.useBackground === true }
      : undefined
  }
  if (key.startsWith('theme:')) {
    return key === 'theme:' + value.id && syncableTheme(value) ? themeValue(value) ?? undefined : undefined
  }
  if (key.startsWith('notes:') && typeof value.text === 'string') return readWidgetData('notes', value)
  if (shortcutGroupsWidgetId(key)) {
    return Array.isArray(value.groups) ? { groups: readWidgetData('links', value).groups ?? [] } : undefined
  }
  if (key.startsWith('links:') && (value.links === null || Array.isArray(value.links))) {
    return { links: readWidgetData('links', value).links }
  }
  return undefined
}

export function cloudSnapshot({ themes, widgets, selection }) {
  const values = new Map()
  const blocked = new Set()
  const eligible = new Set()
  const owners = new Map()
  for (const [id, theme] of themes) {
    const key = 'theme:' + id
    const allowed = syncableTheme(theme)
    const value = allowed && themeValue(theme)
    if (value) values.set(key, value)
    else blocked.add(key)
  }
  for (const id of new Set([...themesById.keys(), ...themes.keys()])) {
    const theme = themes.get(id)
    const allowed = !blocked.has('theme:' + id)
    const layers = theme?.canvas == null && themesById.has(id)
      ? [{ id: defaultWidgetId(defaultLinksId, id), type: 'widget', props: { kind: 'links' } }]
      : readThemeCanvas(id, theme?.canvas).layers
    for (const layer of layers) {
      const kind = layer.props.kind
      if (layer.type !== 'widget' || (kind !== 'notes' && kind !== 'links')) continue
      const key = kind + ':' + layer.id
      const keys = kind === 'links' ? [key, groupsKey(layer.id)] : [key]
      if (allowed) {
        for (const record of keys) {
          eligible.add(record)
          owners.set(record, theme?.name || id)
        }
      } else {
        for (const record of keys) blocked.add(record)
      }
    }
  }
  if (selection) {
    const value = cloudValue('selection', selection)
    if (!value || blocked.has('theme:' + selection.themeId)) blocked.add('selection')
    else values.set('selection', value)
  }
  for (const { id, kind, value } of widgets.values()) {
    const key = kind + ':' + id
    if (!eligible.has(key) || blocked.has(key)) continue
    const normalized = cloudValue(key, value)
    if (normalized !== undefined && !(kind === 'links' && normalized.links === null)) {
      values.set(key, normalized)
    }
    if (kind === 'links') {
      const key = groupsKey(id)
      const groups = cloudValue(key, value)?.groups
      if (groups?.length) values.set(key, { groups })
    }
  }
  return { values, eligible, blocked, owners }
}

export function outgoingCloudChanges(snapshot, entries) {
  const keys = new Set([...snapshot.values.keys(), ...Object.keys(entries)])
  return [...keys].flatMap((key) => {
    const entry = entries[key]
    const value = snapshot.values.get(key) ?? null
    const fingerprint = cloudFingerprint(value)
    const confirmSelection = key === 'selection' && value && entry && !entry.confirmed
    if (snapshot.blocked.has(key) || entry?.conflict
      || (!confirmSelection && fingerprint === (entry?.fingerprint ?? null))) return []
    return [{ key, revision: entry?.revision ?? 0, value }]
  })
}

export function validCloudResponse(response, cursor) {
  return Number.isSafeInteger(response?.cursor) && response.cursor >= cursor && Array.isArray(response.records)
    && response.records.every((row) => typeof row?.key === 'string' && row.key.length <= 100 && recordKey.test(row.key)
      && Number.isSafeInteger(row.revision) && row.revision > 0 && row.revision <= response.cursor
      && Object.hasOwn(row, 'value'))
}
