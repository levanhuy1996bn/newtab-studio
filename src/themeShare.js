import { readCanvas } from './canvasModel.js'
import { assetReferences, cleanName, readDesign, readPalette, readThemeCanvas } from './studioData.js'
import { starterShortcuts } from './shortcutCatalog.js'
import { localized, themesById } from './themeCatalog.js'
import { t } from './i18n.js'

const tokenPattern = /^[a-f0-9]{64}$/
export const validShareToken = (token) => typeof token === 'string' && tokenPattern.test(token)
const sampleVideoId = 'aqz-KE-bpKQ'
const sampleLinks = Object.freeze([
  { label: 'Google', url: 'https://www.google.com/' },
  ...['Facebook', 'YouTube', 'Wikipedia', 'Instagram'].map((name) => starterShortcuts.find(({ label }) => label === name)),
])

export function shareOrigin(value) {
  if (!value?.trim()) return null
  try {
    const url = new URL(value.trim())
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port &&
        url.pathname === '/' && !url.search && !url.hash) return url.origin
  } catch {
    // An invalid deployment URL cannot produce a usable share link.
  }
  return null
}

export function sharedThemeUrl(origin, token) {
  return new URL('/share#' + token, origin).href
}

export function tokenFromShareLink(value, origin) {
  if (!origin) return null
  try {
    const url = new URL(value.trim())
    const token = url.hash.slice(1)
    return url.origin === origin && url.pathname === '/share' && !url.search &&
      !url.username && !url.password && validShareToken(token) ? token : null
  } catch {
    return null
  }
}

// Public snapshots carry widget geometry and styling only. All display data is rebuilt from samples.
export function readShareSnapshot(input) {
  const preset = themesById.get(input?.presetId)
  const name = cleanName(input?.name)
  if (input?.version !== 1 || !preset || !name || !Array.isArray(input.canvas?.layers)) return null
  const design = readDesign(input)
  if (assetReferences(design).length) return null
  const canvas = {
    ...design.canvas,
    layers: design.canvas.layers.map((layer) => {
      const props = { ...layer.props }
      if (layer.type === 'widget') {
        const config = props.config
        props.config = Object.fromEntries(Object.entries(config).filter(([key]) =>
          !['title', 'name', 'date', 'time', 'links', 'videoId', 'newYearSample'].includes(key)))
      }
      if (layer.type === 'text' && props.text.trim()) props.text = 'Mango'
      return { ...layer, name: '', props }
    }),
  }
  return {
    version: 1, presetId: input.presetId, name, overrides: readPalette(input.overrides),
    ...(input.usePresetName === true && preset.names.some((title) => cleanName(title) === name) && { usePresetName: true }),
    ...design, canvas,
    textLayers: design.textLayers.map((layer) => ({ ...layer, text: layer.mode === 'fixed' ? 'Mango' : '', entryId: null })),
  }
}

export function createShareSnapshot(theme, design, name, overrides, { usePresetName = false } = {}) {
  return readShareSnapshot({
    ...design, version: 1, presetId: theme.presetId ?? theme.id, name, overrides,
    usePresetName: usePresetName && themesById.has(theme.id),
    canvas: readThemeCanvas(theme.id, design.canvas),
  })
}

export function sharedThemeName(snapshot, language) {
  const preset = snapshot.usePresetName && themesById.get(snapshot.presetId)
  return preset ? localized(preset.names, language) : snapshot.name
}

export function sampleShareTheme(snapshot, language, now = new Date()) {
  const date = String(now.getFullYear() + 1).padStart(4, '0') + '-01-01'
  const widgets = []
  const canvas = readCanvas({
    ...snapshot.canvas,
    layers: snapshot.canvas.layers.map((layer) => {
      if (layer.type !== 'widget') return layer
      const { id, props } = layer
      const { kind } = props
      let config = props.config
      if (kind === 'links') config = { ...config, links: sampleLinks }
      if (kind === 'eventCountdown') config = { ...config, title: '', date, time: '00:00', newYearSample: true }
      if (kind === 'youtube') config = { ...config, videoId: sampleVideoId }
      if (kind === 'notes') widgets.push({ id, kind, value: { text: t('starterNotesExample', language) } })
      if (kind === 'todo') widgets.push({ id, kind, value: { tasks: [
        { id: 'sample-task-1', text: t('starterTaskExample', language), done: false },
        { id: 'sample-task-2', text: t('starterTaskDone', language), done: true },
      ] } })
      return { ...layer, props: { ...props, config } }
    }),
  })
  return { design: { ...snapshot, canvas }, widgets }
}
