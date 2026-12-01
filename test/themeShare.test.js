import assert from 'node:assert/strict'
import test from 'node:test'
import { createShareSnapshot, readShareSnapshot, sampleShareTheme, sharedThemeName, sharedThemeUrl, shareOrigin, tokenFromShareLink } from '../src/themeShare.js'
import { themes } from '../src/themeCatalog.js'
import { readWidget } from '../src/widgetModel.js'

const theme = themes.find((item) => item.id === 'forest-hour')
const token = 'ab'.repeat(32)
const host = 'https://mango.example'
const localImage = 'asset:00000000-0000-4000-8000-000000000000'
const layer = (kind, config) => ({ id: kind, type: 'widget', x: 30, width: 300, opacity: 72,
  props: { kind, config, surface: 'glass' } })

test('share links use the exact preview origin and keep the lookup token in the fragment', () => {
  assert.equal(shareOrigin(host + '/'), host)
  for (const input of ['http://mango.example', host + ':1234', host + '/other', host + '?a=1', 'https://user@mango.example']) {
    assert.equal(shareOrigin(input), null)
  }
  const link = sharedThemeUrl(host, token)
  assert.equal(tokenFromShareLink(link, host), token)
  for (const input of [link.replace('mango.example','mango.example.test'), link.replace('/share','/other'), link + 'a',
    link.replace('#','?'), link.replace('#','?x=1#')]) assert.equal(tokenFromShareLink(input, host), null)
})

test('sharing preserves presentation but neither reads nor exports custom widget data or text', () => {
  const snapshot = createShareSnapshot(theme, {
    effects: { liveWallpaper: true, windSpeed: 'fast', backdrop: 'rain' },
    canvas: { clockManaged: true, widgetLayout: { mode: 'auto', order: ['notes', 'links'] }, layers: [
      { ...layer('notes', { title: 'Private title' }), name: 'Private layer', hidden: true },
      layer('links', { links: [{ url: 'https://example.com/private', label: 'Private link' }] }),
      layer('greeting', { name: 'Private name' }),
      layer('eventCountdown', { title: 'Private event', date: '2026-11-20', time: '13:00', appearance: 'ring' }),
      layer('youtube', { videoId: 'jNQXAC9IVRw' }),
      { type: 'text', id: 'canvas-text', props: { text: 'Private canvas text' } },
    ] },
    textLayers: [{ type: 'text', id: 'headline', text: 'Private headline' }],
    widgets: [{ text: 'Private note' }],
  }, 'Rain scene', null)
  assert.ok(snapshot)
  assert.doesNotMatch(JSON.stringify(snapshot), /Private|example\.com|2026-11-20|jNQXAC9IVRw/)
  const roundTrip = readShareSnapshot(JSON.parse(JSON.stringify(snapshot)))
  assert.deepEqual(roundTrip, snapshot)
  const { design, widgets } = sampleShareTheme(roundTrip, 'vi', new Date(2029, 11, 30))
  const [notes, links, , countdown, youtube] = design.canvas.layers
  assert.deepEqual(design.canvas.widgetLayout.order, ['notes', 'links'])
  assert.equal(notes.hidden, true)
  assert.equal(notes.x, 30)
  assert.equal(notes.width, 300)
  assert.equal(notes.opacity, 72)
  assert.equal(links.props.config.links.length, 5)
  assert.equal(countdown.props.config.date, '2030-01-01')
  assert.equal(countdown.props.config.time, '00:00')
  assert.equal(countdown.props.config.appearance, 'ring')
  assert.equal(countdown.props.config.title, '')
  assert.equal(countdown.props.config.newYearSample, true)
  const savedCountdown = readWidget('eventCountdown', JSON.parse(JSON.stringify(countdown.props.config)))
  assert.deepEqual(savedCountdown, countdown.props.config)
  const renamed = readWidget('eventCountdown', { ...savedCountdown, title: 'New Year' })
  assert.equal(renamed.title, 'New Year')
  assert.equal(renamed.newYearSample, undefined)
  const english = sampleShareTheme(roundTrip, 'en', new Date(2029, 11, 30))
  assert.deepEqual(english.design.canvas.layers[3].props.config, savedCountdown)
  assert.match(youtube.props.config.videoId, /^[\w-]{11}$/)
  assert.equal(design.effects.liveWallpaper, true)
  assert.equal(design.effects.windSpeed, 'fast')
  assert.equal(widgets[0].kind, 'notes')
})

test('uploaded backgrounds, slideshow slides and canvas images cannot be shared', () => {
  for (const design of [
    { background: { type: 'image', assetId: localImage } },
    { background: { type: 'slideshow', assetIds: [theme.wallpaper.assetId, localImage] } },
    { canvas: { layers: [{ id: 'image', type: 'image', props: { assetId: localImage } }] } },
  ]) assert.equal(createShareSnapshot(theme, design, 'Test'), null)
  assert.ok(createShareSnapshot(theme, {}, 'Preset'))
})

test('only newly shared original preset names follow the preview language', () => {
  const preset = themes.find(({ id }) => id === 'stone-village-square')
  const [english, vietnamese] = preset.names
  const published = createShareSnapshot(preset, {}, vietnamese, null, { usePresetName: true })
  const loaded = readShareSnapshot(JSON.parse(JSON.stringify(published)))
  assert.equal(sharedThemeName(loaded, 'vi'), vietnamese)
  assert.equal(sharedThemeName(loaded, 'en'), english)

  const legacy = createShareSnapshot(preset, {}, vietnamese)
  const custom = createShareSnapshot(preset, {}, 'My stone village', null, { usePresetName: true })
  const savedCopy = createShareSnapshot({ id: 'theme:copy', presetId: preset.id }, {}, vietnamese, null, { usePresetName: true })
  for (const [snapshot, name] of [[legacy, vietnamese], [custom, 'My stone village'], [savedCopy, vietnamese]]) {
    assert.equal(snapshot.usePresetName, undefined)
    assert.equal(sharedThemeName(snapshot, 'vi'), name)
    assert.equal(sharedThemeName(snapshot, 'en'), name)
  }
})
