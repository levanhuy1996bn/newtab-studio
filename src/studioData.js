import { localPictureIds, needsImage, readBackground } from './background.js'
import { canvasLimit, canvasSize, localCanvasPictures, readCanvas } from './canvasModel.js'
import { readEffects } from './effects.js'
import { defaultThemeId, isCustomThemeId, themesById } from './themeCatalog.js'
import { readTextLayers } from './typography.js'
import { hasClockWidget, widgetRegistry } from './widgetModel.js'
import { defaultClockLayer, personalLayoutCanvas } from './widgetLayouts.js'
import { starterShortcuts } from './shortcutCatalog.js'

export const defaultWorkspaceId = 'default'
export const defaultWorkspace = { id: defaultWorkspaceId, name: '' }
export const designParts = ['background', 'textLayers', 'canvas', 'effects']
export const editableThemeParts = [...designParts, 'overrides']
export const defaultQuoteId = 'default-daily-quote'
export const defaultSearchId = 'default-search'
export const defaultLinksId = 'default-quick-links'
export function defaultWidgetId(id, themeId) {
  const scoped = id + '-' + themeId.replace(':', '-')
  return scoped.length <= 64 ? scoped : themeId.slice(6)
}
export { isCustomThemeId, isThemeId } from './themeCatalog.js'
export const isWorkspaceId = (id) => id === defaultWorkspaceId || (typeof id === 'string' && /^workspace:[\w-]{1,64}$/.test(id))
export const cleanName = (value) => typeof value === 'string' ? value.trim().slice(0, 60) : ''
export const isPersonalLayoutId = (id) => typeof id === 'string' && /^layout:[\w-]{1,64}$/.test(id)
export const personalLayoutLimit = 2048

export function readPersonalLayout(value) {
  const name = cleanName(value?.name)
  if (!name || !isPersonalLayoutId(value.id) || !Array.isArray(value.canvas?.layers)) return null
  return { id: value.id, name, canvas: personalLayoutCanvas(value.canvas),
    createdAt: Number.isFinite(value.createdAt) ? value.createdAt : 0 }
}

export function readPalette(value) {
  const { base, accent, text } = value ?? {}
  const valid = (color) => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)
  if (!valid(base) || !valid(accent)) return null
  return { base: base.toLowerCase(), accent: accent.toLowerCase(), ...(valid(text) && { text: text.toLowerCase() }) }
}

export function readDesignPart(key, value) {
  switch (key) {
    case 'background': return value ? readBackground(value) : null
    case 'textLayers': return readTextLayers(value)
    case 'canvas': return readCanvas(value)
    case 'effects': return readEffects(value)
    case 'overrides': return readPalette(value)
    default: return undefined
  }
}

export function readDesign(value) {
  return Object.fromEntries(designParts.map((key) => [key, readDesignPart(key, value?.[key])]))
}

function initialPresetCanvas(themeId) {
  const [width] = widgetRegistry.quote.size
  const height = 168
  return { layers: [
    { id: defaultSearchId, type: 'widget', props: { kind: 'search' }, x: 760, y: 104, width: 410, height: 96 },
    { id: defaultLinksId, type: 'widget', props: { kind: 'links', config: { links: starterShortcuts } },
      x: 760, y: 214, width: 410, height: 196 },
    { id: defaultQuoteId, type: 'widget', props: { kind: 'quote' },
      x: canvasSize.width - width, y: canvasSize.height - height, width, height },
  ].map((layer) => ({ ...layer, id: defaultWidgetId(layer.id, themeId) })) }
}

export function readThemeCanvas(themeId, canvas) {
  const design = readCanvas(canvas ?? (themesById.has(themeId) ? initialPresetCanvas(themeId) : undefined))
  if (canvas && themesById.has(themeId)) {
    const starterId = defaultWidgetId(defaultLinksId, themeId)
    design.layers = design.layers.map((layer) => {
      if (layer.id !== starterId || layer.props.kind !== 'links') return layer
      const { config } = layer.props
      const initialLinks = config.links.length === 4 && config.links.every(({ url, label }, index) =>
        url === starterShortcuts[index].url && label === starterShortcuts[index].label)
      return initialLinks ? { ...layer, props: { ...layer.props, config: { ...config, links: starterShortcuts } } } : layer
    })
  }
  if (design.clockManaged || (!themesById.has(themeId) && !isCustomThemeId(themeId))) return design
  // Older layouts relied on the scene clock when no visible widget supplied a clock.
  if (hasClockWidget(design)) return { ...design, clockManaged: true }
  if (design.layers.length >= canvasLimit) return design
  const id = defaultWidgetId(defaultClockLayer.id, themeId)
  const occupiedIds = new Set(design.layers.map((layer) => layer.id))
  let clockId = id
  for (let suffix = 1; occupiedIds.has(clockId); suffix += 1) {
    clockId = id.slice(0, 60) + '-' + suffix
  }
  const clock = { ...defaultClockLayer, id: clockId }
  return readCanvas({ ...design, clockManaged: true, layers: [clock, ...design.layers] })
}

export function assetReferences({ background, canvas }) {
  return [...new Set([...localPictureIds(background), ...localCanvasPictures(canvas)])]
}

export function remapDesign(design, assets, layers = new Map()) {
  const { background, canvas } = design
  const asset = (id) => assets.get(id) ?? id
  const layerId = (id) => layers.get(id) ?? id
  return {
    ...design,
    background: background?.type === 'image' ? { ...background, assetId: asset(background.assetId) }
      : background?.type === 'slideshow' ? { ...background, assetIds: background.assetIds.map(asset) } : background,
    canvas: {
      ...canvas,
      layers: (canvas?.layers ?? []).map((layer) => ({
        ...layer, id: layerId(layer.id),
        props: layer.type === 'image' ? { ...layer.props, assetId: asset(layer.props.assetId) } : layer.props,
      })),
      ...(canvas?.widgetLayout && { widgetLayout: { ...canvas.widgetLayout, order: canvas.widgetLayout.order.map(layerId) } }),
    },
  }
}

export function catalogTheme(theme) {
  const preset = themesById.get(theme.presetId) ?? themesById.get(defaultThemeId)
  return { ...preset, ...theme, names: [theme.name, theme.name] }
}

// Old records stored only the parts present at the time. Their defaults are read on demand.
export function themeRecord(input, id = input.id) {
  const design = readDesign(input)
  const overrides = readPalette(input.overrides)
  const background = !design.background || design.background.type === 'preset' ? null : design.background
  if (background && needsImage(background)) return null
  return {
    ...design, background, id,
    schemaVersion: isCustomThemeId(id) ? 6 : 5,
    updatedAt: Number.isFinite(input.updatedAt) ? input.updatedAt : Date.now(),
    ...(overrides && { overrides }),
    ...(isCustomThemeId(id) && {
      presetId: themesById.has(input.presetId) ? input.presetId : defaultThemeId,
      name: cleanName(input.name),
      workspaceId: isWorkspaceId(input.workspaceId) ? input.workspaceId : defaultWorkspaceId,
      overrides,
    }),
  }
}
