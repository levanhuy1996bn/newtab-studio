import { canvasLimit, canvasSize, countWidgetLayers, makeLayer, readCanvas } from './canvasModel.js'
import { starterShortcuts } from './shortcutCatalog.js'
import { widgetLimits, widgetRegistry } from './widgetModel.js'

export const defaultClockLayer = {
  id: 'default-clock', type: 'widget', props: { kind: 'digital' },
  x: 58, y: 246, width: 360, height: 183,
}

export function isDefaultClockPosition(layer) {
  return layer.type === 'widget' && layer.props.kind === 'digital'
    && layer.rotation === 0 && ['x', 'y', 'width', 'height'].every((key) => layer[key] === defaultClockLayer[key])
}

export const layoutPresets = {
  minimal: [['digital', 400, 74, 400, 144], ['search', 340, 286, 520, 120], ['quote', 390, 460, 420, 130]],
  work: [['digital', 60, 52, 350, 126], ['search', 505, 52, 635, 126], ['todo', 60, 224, 416, 345],
    ['calendar', 510, 224, 340, 345], ['links', 880, 224, 260, 345]],
  study: [['greeting', 65, 52, 390, 138], ['digital', 530, 52, 390, 138], ['eventCountdown', 65, 228, 390, 254],
    ['notes', 530, 228, 560, 330]],
}

export const defaultStarterLayout = 'everyday'
export const starterLayouts = {
  airy: [['digital', 58, 246, 360, 183]],
  everyday: [
    ['digital', 58, 212, 360, 148], ['weather', 62, 366, 340, 228],
    ['search', 720, 214, 454, 93], ['links', 720, 315, 454, 147],
  ],
  focus: [
    ['digital', 58, 72, 335, 133], ['calendar', 62, 216, 310, 270],
    ['notes', 800, 60, 374, 208], ['todo', 800, 280, 374, 224],
  ],
  upcoming: [
    ['digital', 58, 62, 255, 112], ['eventCountdown', 58, 406, 280, 245, { appearance: 'ring' }],
    ['links', 720, 376, 454, 144],
  ],
  morning: [
    ['greeting', 58, 158, 405, 126], ['analog', 68, 280, 208, 208],
    ['weather', 784, 224, 390, 232],
  ],
  planner: [
    ['calendar', 62, 84, 342, 286], ['eventCountdown', 62, 392, 392, 184, { appearance: 'calendar' }],
    ['todo', 782, 90, 392, 292],
  ],
  unwind: [
    ['digital', 58, 64, 272, 112], ['links', 58, 211, 405, 152],
    ['youtube', 623, 95, 551, 377],
  ],
  wallpaper: [],
}

const starterQuote = ['quote', 798, 521, 376, 134]
const starterLinkLabels = ['YouTube', 'Facebook', 'ChatGPT', 'Instagram', 'Steam']
const layoutLinks = starterLinkLabels.map((label) => starterShortcuts.find((link) => link.label === label))

export function starterCanvas(layout, newIds = false) {
  if (!Object.hasOwn(starterLayouts, layout)) return null
  return readCanvas({
    clockManaged: true,
    layers: [...starterLayouts[layout], starterQuote].map(([kind, x, y, width, height, config]) => ({
      id: newIds ? crypto.randomUUID() : 'starter-' + kind,
      type: 'widget',
      x, y, width, height,
      props: { kind, config: kind === 'links' ? { links: layoutLinks } : config },
    })),
  })
}

export function personalLayoutCanvas(canvas, newIds = false) {
  const saved = readCanvas(canvas)
  const ids = new Map()
  const layers = saved.layers.filter((layer) => layer.type === 'widget' && !layer.hidden)
    .map(({ id, type, x, y, width, height, rotation, props: { kind, config, surface, surfaceOpacity } }) => {
      const nextId = newIds ? crypto.randomUUID() : id
      ids.set(id, nextId)
      const layoutConfig = kind === 'links' ? { links: layoutLinks }
        : kind === 'eventCountdown' ? { appearance: config.appearance } : undefined
      return { id: nextId, type, x, y, width, height, rotation, props: { kind, surface, surfaceOpacity, config: layoutConfig } }
    })
  const { widgetLayout } = saved
  return readCanvas({
    clockManaged: true, layers,
    widgetLayout: widgetLayout && { mode: widgetLayout.mode, order: widgetLayout.order?.map((id) => ids.get(id)) },
  })
}

export function orderedWidgets(canvas) {
  const widgets = new Map((canvas?.layers ?? []).filter(({ type }) => type === 'widget').map((layer) => [layer.id, layer]))
  const ordered = []
  for (const id of canvas?.widgetLayout?.order ?? []) {
    if (widgets.has(id)) ordered.push(widgets.get(id))
    widgets.delete(id)
  }
  return [...ordered, ...widgets.values()]
}

const overlaps = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x
  && a.y < b.y + b.height && a.y + a.height > b.y

function place(existing, designs) {
  if (!designs.length || existing.length + designs.length > canvasLimit) return null
  if (Object.entries(widgetLimits).some(([kind, limit]) =>
    countWidgetLayers(existing, kind) + designs.filter(([type]) => type === kind).length > limit)) return null
  const occupied = existing.filter((layer) => !layer.hidden)
  const minX = Math.min(...designs.map(([, x]) => x))
  const minY = Math.min(...designs.map(([, , y]) => y))
  const width = Math.max(...designs.map(([, x, , w]) => x + w)) - minX
  const height = Math.max(...designs.map(([, , y, , h]) => y + h)) - minY
  for (const scale of [1, 0.85, 0.7]) {
    const limitX = canvasSize.width - width * scale
    const limitY = canvasSize.height - height * scale
    const candidates = [[Math.min(minX, limitX), Math.min(minY, limitY)]]
    for (let y = 0; y <= limitY; y += 24) {
      for (let x = 0; x <= limitX; x += 24) candidates.push([x, y])
    }
    candidates.push([limitX, limitY])
    for (const [originX, originY] of candidates) {
      const boxes = designs.map(([kind, x, y, w, h]) => ({
        kind, x: originX + (x - minX) * scale, y: originY + (y - minY) * scale, width: w * scale, height: h * scale,
      }))
      if (boxes.every((box) => !occupied.some((layer) => overlaps(box, layer)))) {
        return boxes.map(({ kind, ...box }, index) => ({ ...makeLayer('widget', index, { kind }), ...box }))
      }
    }
  }
  return null
}

export function insertPreset(layers, preset) {
  return Object.hasOwn(layoutPresets, preset) ? place(layers, layoutPresets[preset]) : null
}

export function insertWidget(layers, kind) {
  if (!Object.hasOwn(widgetRegistry, kind)) return null
  const [width, height] = widgetRegistry[kind].size
  return place(layers, [[kind, 72, 54, width, height]])
}
