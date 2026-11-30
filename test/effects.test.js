import assert from 'node:assert/strict'
import test from 'node:test'
import { animatedWallpaperSizes, hasEffectChoice, hasEffects, liveWallpaperEnabled, readEffects, readSchedule, scheduledThemeId, suggestedEffects,
  supportsLiveWallpaper, supportsWallpaperRain } from '../src/effects.js'
import { exportLayout } from '../src/layoutExport.js'
import { defaultThemeId, themes, themesById } from '../src/themeCatalog.js'
import { wallpaperRegions } from '../src/wallpaperMotionRegions.js'
import { galleryMotionRegions } from '../src/galleryMotionRegions.js'
import { rainScenes, sampleRainDrip } from '../src/wallpaperRain.js'

const at = (hour, minute = 0) => new Date(2026, 10, 26, hour, minute)

test('legacy themes keep motion disabled and exports keep only supported motion settings', () => {
  assert.equal(hasEffects(readEffects()), false)
  assert.equal(Object.hasOwn(exportLayout({ themeId: defaultThemeId }), 'effects'), false)
  const effects = { backdrop: 'rain', widget: 'rise', text: 'invalid', speed: 'fast', finish: 'loop' }
  assert.deepEqual(exportLayout({ themeId: defaultThemeId, effects }).effects, {
    backdrop: 'rain', widget: 'rise', text: 'none', speed: 'fast', strength: 'normal', finish: 'loop',
  })
})

test('recommendations match the active built-in artwork and keep wind independent of precipitation', () => {
  const forest = suggestedEffects(themesById.get('forest-hour').wallpaper)
  assert.deepEqual([forest.backdrop, forest.speed, forest.strength, forest.windSpeed], ['rain', 'slow', 'subtle', 'slow'])
  const lanterns = themesById.get('lanterns-after-rain').wallpaper
  assert.equal(supportsLiveWallpaper(lanterns), true)
  assert.equal(suggestedEffects(lanterns).liveWallpaper, true)
  const forestWallpaper = themesById.get('forest-hour').wallpaper
  assert.equal(liveWallpaperEnabled(forestWallpaper, forest), true)
  assert.equal(liveWallpaperEnabled(forestWallpaper, readEffects({ windSpeed: 'normal' })), true)
  assert.equal(liveWallpaperEnabled(forestWallpaper, readEffects({ windSpeed: 'normal', liveWallpaper: false })), false)
  assert.equal(liveWallpaperEnabled(forestWallpaper, readEffects()), false)
  assert.equal(liveWallpaperEnabled(lanterns, readEffects({ windSpeed: 'normal' })), false)
  assert.equal(suggestedEffects({ type: 'image', assetId: 'asset:personal' }), null)
  const snow = suggestedEffects(themesById.get('alpine-air').wallpaper)
  assert.equal(snow.backdrop, 'snow')
  assert.deepEqual(exportLayout({ themeId: defaultThemeId, effects: snow }).effects, snow)
  const off = readEffects({ windSpeed: 'off', liveWallpaper: false, suggestionSeen: true })
  assert.equal(hasEffects(off), false)
  assert.equal(hasEffectChoice(off), true)
  assert.deepEqual(exportLayout({ themeId: defaultThemeId, effects: off }).effects, off)
})

test('authored wallpaper motion stays within the published artwork and is selectable in the gallery', () => {
  const stillWallpaper = themesById.get('moss-roof-hamlet').wallpaper
  assert.equal(supportsLiveWallpaper(stillWallpaper), false)
  assert.equal(liveWallpaperEnabled(stillWallpaper, readEffects({ liveWallpaper: true })), false)
  assert.deepEqual([...Object.keys(wallpaperRegions), ...Object.keys(galleryMotionRegions)].sort(),
    themes.map(({ wallpaper }) => wallpaper).filter(supportsLiveWallpaper).map(({ assetId }) => assetId).sort())
  for (const { wallpaper } of themes) {
    assert.equal(liveWallpaperEnabled(wallpaper, suggestedEffects(wallpaper)), supportsLiveWallpaper(wallpaper))
  }
  for (const [id, regions] of Object.entries(wallpaperRegions)) {
    assert.ok(themes.some(({ wallpaper }) => wallpaper?.assetId === id), id)
    const [width, height] = animatedWallpaperSizes[id]
    assert.ok(regions.length && regions.every(({ points }) =>
      points.every(([x, y]) => x >= 0 && y >= 0 && x <= width && y <= height)), id)
  }
  assert.ok(wallpaperRegions['bundled:islands-in-blue'].some(({ water }) => water))
  assert.ok(wallpaperRegions['bundled:cedar-path'].every(({ water }) => !water))
  for (const [id, regions] of Object.entries(galleryMotionRegions)) {
    assert.ok(regions.length && regions.every(({ kind, relative, points }) => relative
      && ['water', 'foliage', 'sky', 'light', 'bubbles', 'cloth'].includes(kind) && points.length >= 3
      && points.every(([x, y]) => x >= 0 && y >= 0 && x <= 100 && y <= 100)), id)
  }
})

test('Forest Hour drops gather, fall, and only create ripples after hitting the wet road', () => {
  const [first, second] = rainScenes['bundled:forest-road'].drips
  const gathering = sampleRainDrip(first, 0.45).drop
  const falling = sampleRainDrip(first, 1.1).drop
  const impact = sampleRainDrip(first, 1.60)
  const spreading = sampleRainDrip(first, 2.01)
  assert.equal(gathering.trail, 0)
  assert.ok(falling.trail > 0 && falling.y > gathering.y && falling.y < impact.pool[1])
  assert.equal(impact.rings.length, 1)
  assert.ok(impact.splash > 0)
  assert.equal(spreading.rings.length, 3)
  assert.ok(spreading.rings[0].radius > impact.rings[0].radius)
  assert.equal(spreading.splash, 0)
  assert.equal(sampleRainDrip(first, 3.3), null)
  assert.equal(sampleRainDrip(second, 3.3), null)
  assert.ok(sampleRainDrip(second, 5.02).rings.length)
})

test('rain scenes have matching artwork and every impact is inside its own puddle', () => {
  assert.deepEqual(Object.keys(rainScenes).sort(), themes.map(({ wallpaper }) => wallpaper.assetId)
    .filter(supportsWallpaperRain).sort())
  for (const [id, { bounds: [left, top, width, height], drips }] of Object.entries(rainScenes)) {
    const [imageWidth, imageHeight] = animatedWallpaperSizes[id]
    assert.ok(left >= 0 && top >= 0 && left + width <= imageWidth && top + height <= imageHeight, id)
    const wallpaper = themes.find(({ wallpaper }) => wallpaper.assetId === id).wallpaper
    assert.equal(suggestedEffects(wallpaper).backdrop, 'rain', id)
    for (const { tip, pool: [x, y], surface } of drips) {
      assert.ok([tip, ...surface].every(([px, py]) => px >= left && px <= left + width && py >= top && py <= top + height))
      const crossings = surface.filter(([x1, y1], i) => {
        const [x2, y2] = surface[(i + 1) % surface.length]
        return (y1 > y) !== (y2 > y) && x < x1 + (x2 - x1) * (y - y1) / (y2 - y1)
      })
      assert.equal(crossings.length % 2, 1, id)
    }
  }
})

test('day and night and custom schedules resolve local boundaries, overlaps and gaps', () => {
  const dayNight = readSchedule({ mode: 'dayNight' })
  assert.equal(scheduledThemeId(dayNight, at(6, 59)), 'coastal-train')
  assert.equal(scheduledThemeId(dayNight, at(7)), defaultThemeId)
  assert.equal(scheduledThemeId(dayNight, at(19)), 'coastal-train')
  const custom = readSchedule({ mode: 'custom', rules: [
    { start: '22:00', end: '06:00', themeId: 'midnight-orbit' },
    { start: '01:00', end: '08:00', themeId: 'alpine-air' },
    { start: '12:00', end: '12:00', themeId: 'dune-walk' },
  ] })
  assert.equal(scheduledThemeId(custom, at(22)), 'midnight-orbit')
  assert.equal(scheduledThemeId(custom, at(1)), 'midnight-orbit')
  assert.equal(scheduledThemeId(custom, at(6)), 'alpine-air')
  assert.equal(scheduledThemeId(custom, at(8)), defaultThemeId)
  assert.equal(scheduledThemeId(custom, at(12)), defaultThemeId)
  assert.equal(scheduledThemeId(readSchedule(), at(22)), null)
})
