import assert from 'node:assert/strict'
import test from 'node:test'
import { makeLayer, readCanvas } from '../src/canvasModel.js'
import { exportLayout } from '../src/layoutExport.js'
import { defaultStarterLayout, insertPreset, insertWidget, layoutPresets, orderedWidgets, starterCanvas, starterLayouts } from '../src/widgetLayouts.js'
import { calendarModel, historyShortcuts, httpUrl, readWidget, readWidgetData, widgetKinds } from '../src/widgetModel.js'

test('widget settings validate links and preserve old Search widgets without a provider override', () => {
  assert.equal(httpUrl('javascript:alert(1)'), null)
  assert.equal(httpUrl('data:text/html,hi'), null)
  assert.equal(httpUrl('https://someone:secret@example.com'), null)
  assert.equal(readWidget('missing', {}), null)
  assert.deepEqual(readWidget('links', { links: [{ url: 'https://example.com' }, { url: 'file:///tmp/a' }] }).links,
    [{ url: 'https://example.com/', label: 'example.com' }])
  assert.deepEqual(readWidget('search', { title: 'Search my way', engine: 'bing' }), { title: 'Search my way' })
})

test('calendar uses locale starting days and supports month rollover', () => {
  const sunday = new Date(2026, 1, 1, 12)
  assert.equal(calendarModel(sunday, false).offset, 0)
  assert.equal(calendarModel(sunday, true).offset, 6)
  assert.equal(calendarModel(new Date(2028, 1, 29), true).days, 29)
  assert.deepEqual(calendarModel(new Date(2026, 12, 1), true), { year: 2027, month: 0, offset: 4, days: 31 })
})

test('older widget layouts drop retired timers and clear legacy surfaces for plain widgets', () => {
  const kinds = ['digital', 'analog', 'greeting', 'links', 'search', 'notes', 'countdown', 'pomodoro']
  const { layers } = readCanvas({ layers: kinds.map((kind) => ({
    id: kind, type: 'widget', opacity: 20, props: { kind, surface: 'paper', surfaceOpacity: 80, color: '#202a25' },
  })) })
  assert.deepEqual(layers.map(({ id }) => id), kinds.slice(0, 6))
  for (const layer of layers.slice(0, 5)) {
    assert.equal(layer.opacity, 100)
    assert.equal(layer.props.surface, 'clear')
    assert.equal(layer.props.surfaceOpacity, undefined)
    assert.equal(layer.props.color, '#fffdf4')
  }
  assert.equal(layers.at(-1).props.surface, 'paper')
  assert.ok(widgetKinds.includes('eventCountdown'))
  assert.ok(!widgetKinds.includes('pomodoro') && !widgetKinds.includes('countdown'))
})

test('shortcuts preserve legacy fallback, deliberate removal, and safe history ordering', () => {
  const first = { url: 'https://first.example/', title: 'First', visitCount: 12, lastVisitTime: 11 }
  const recent = { url: 'https://recent.example/', title: 'Recent', visitCount: 2, lastVisitTime: 30 }
  const items = [recent, { ...first, lastVisitTime: 5 }, first, { url: 'chrome://settings', visitCount: 100, lastVisitTime: 50 }]
  assert.deepEqual(historyShortcuts(items, 'frequent').map(({ label }) => label), ['First', 'Recent'])
  assert.deepEqual(historyShortcuts(items, 'recent').map(({ label }) => label), ['Recent', 'First'])
  assert.deepEqual(readWidgetData('links'), { source: 'manual', links: null })
  assert.deepEqual(readWidgetData('links', { source: 'recent', links: [] }), { source: 'recent', links: [] })
  assert.equal(readWidgetData('links', { links: Array.from({ length: 14 }, (_, index) => ({ url: 'https://example.com/' + index })) }).links.length, 12)
})

test('shortcut groups retain the original list and normalize stored group data', () => {
  const legacyLink = { url: 'https://legacy.example/', label: 'Legacy' }
  const groupLink = { url: 'https://team.example/', label: 'Team' }
  const value = readWidgetData('links', {
    links: [legacyLink], activeGroupId: 'missing',
    groups: [
      { id: 'work', name: ' Công việc ', links: [groupLink, groupLink, { url: 'data:text/html,hi' }] },
      { id: 'duplicate', name: 'CÔNG VIỆC', links: [] },
      { id: 'personal', name: 'Cá nhân', links: [] },
    ],
  })
  assert.deepEqual(value, { source: 'manual', links: [legacyLink], groups: [
    { id: 'work', name: 'Công việc', links: [groupLink] },
    { id: 'personal', name: 'Cá nhân', links: [] },
  ] })
  assert.equal(readWidgetData('links', { ...value, activeGroupId: 'work' }).activeGroupId, 'work')
  assert.equal(readWidgetData('links', { links: null, groups: value.groups }).links, null)
})

test('preset insertion finds space, preserves existing layers and creates distinct IDs', () => {
  const first = insertPreset([], 'minimal')
  const second = insertPreset(first, 'minimal')
  assert.equal(first.length, 3)
  assert.equal(second.length, 3)
  assert.equal(new Set([...first, ...second].map((layer) => layer.id)).size, 6)
  const occupied = [{ ...makeLayer('rect', 0), x: 0, y: 0, width: 1200, height: 675 }]
  assert.equal(insertWidget(occupied, 'notes'), null)
  for (const key of Object.keys(layoutPresets)) assert.ok(insertPreset([], key))
})

test('starter layouts keep one Daily Quote in the same corner and save with independent widget IDs', () => {
  const expected = {
    airy: ['digital'],
    everyday: ['digital', 'weather', 'search', 'links'],
    focus: ['digital', 'calendar', 'notes', 'todo'],
    upcoming: ['digital', 'eventCountdown', 'links'],
    morning: ['greeting', 'analog', 'weather'],
    planner: ['calendar', 'eventCountdown', 'todo'],
    unwind: ['digital', 'links', 'youtube'],
    wallpaper: [],
  }
  assert.equal(defaultStarterLayout, 'everyday')
  assert.deepEqual(Object.keys(starterLayouts), Object.keys(expected))
  const reference = starterCanvas('wallpaper').layers[0]
  for (const [id, kinds] of Object.entries(expected)) {
    const preview = starterCanvas(id)
    assert.deepEqual(preview.layers.map(({ props }) => props.kind), [...kinds, 'quote'])
    assert.deepEqual(preview.layers.at(-1), reference)
    const saved = starterCanvas(id, true)
    assert.equal(saved.clockManaged, true)
    assert.deepEqual(readCanvas(saved), saved)
    assert.ok(saved.layers.every(({ id: layerId }, index) => layerId !== preview.layers[index].id))
  }
  const countdown = starterCanvas('upcoming').layers.find(({ props }) => props.kind === 'eventCountdown')
  assert.equal(countdown.props.config.appearance, 'ring')
  assert.equal(countdown.props.config.date, '')
})

test('layout export retains widget configuration and excludes private widget data', () => {
  const widget = makeLayer('widget', 0, { kind: 'notes', config: { title: 'Notes' } })
  assert.equal(widget.props.surfaceOpacity, 26)
  widget.props.surfaceOpacity = 14
  widget.props.data = { text: 'private-note' }
  const oldCanvas = readCanvas({ layers: [makeLayer('rect', 0)] })
  assert.equal(oldCanvas.layers[0].type, 'rect')
  const data = exportLayout({
    themeId: 'forest-hour', canvas: { layers: [widget] },
    widgetData: { [widget.id]: { text: 'private-note' } },
  })
  assert.equal(data.canvas.layers[0].props.config.title, 'Notes')
  assert.equal(data.canvas.layers[0].props.surfaceOpacity, 14)
  assert.equal(data.canvas.layers[0].opacity, 100)
  assert.ok(!JSON.stringify(data).includes('private-note'))
  assert.equal(Object.hasOwn(data, 'widgetData'), false)
})

test('automatic order exports independently of saved layer geometry and defaults to Free Canvas for older themes', () => {
  const layers = insertPreset([], 'work')
  const [clock, search, todo] = layers
  layers[2] = { ...todo, rotation: 18, hidden: true }
  const legacy = readCanvas({ layers })
  assert.equal(legacy.widgetLayout, undefined)
  const order = [todo.id, 'deleted', search.id, todo.id]
  const auto = readCanvas({ layers, widgetLayout: { mode: 'auto', order } })
  assert.deepEqual(auto.layers, legacy.layers)
  assert.deepEqual(auto.widgetLayout, { mode: 'auto', order: [todo.id, search.id] })
  assert.deepEqual(orderedWidgets(auto).map(({ id }) => id), [todo.id, search.id, clock.id, ...layers.slice(3).map(({ id }) => id)])
  const free = readCanvas({ ...auto, widgetLayout: { ...auto.widgetLayout, mode: 'free' } })
  assert.deepEqual(free.layers, legacy.layers)
  assert.deepEqual(free.widgetLayout.order, auto.widgetLayout.order)
  assert.deepEqual(exportLayout({ themeId: 'forest-hour', canvas: auto }).canvas, auto)
})

test('analog face and markings normalize older designs and survive export', () => {
  const legacy = readWidget('analog', { seconds: false })
  assert.equal(legacy.face, 'ivory')
  assert.equal(legacy.markings, 'numbers')
  assert.equal(legacy.seconds, false)
  const layer = makeLayer('widget', 0, { kind: 'analog', config: { face: 'copper', markings: 'dots', seconds: false } })
  const exported = exportLayout({ themeId: 'forest-hour', canvas: { layers: [layer] } })
  assert.deepEqual(exported.canvas.layers[0].props.config, { title: '', face: 'copper', markings: 'dots', seconds: false })
  assert.deepEqual(readWidget('analog', { face: 'unknown', markings: '__proto__' }), readWidget('analog'))
})
