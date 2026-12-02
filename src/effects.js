import { defaultThemeId, isThemeId, themes } from './themeCatalog.js'
import { newProWallpapers } from './proWallpapers.js'

export const backdropEffects = ['none', 'snow', 'leaves', 'stars', 'rain', 'particles', 'color', 'parallax']
export const entryEffects = ['none', 'fade', 'rise', 'float']
export const effectSpeeds = ['slow', 'normal', 'fast']
export const windSpeeds = ['off', ...effectSpeeds]
export const effectStrengths = ['subtle', 'normal', 'strong']
export const scheduleLimit = 8
export const forestWallpaperId = 'bundled:forest-road'
const lanternWallpaperId = 'bundled:lanterns-after-rain'
const villageWallpaperId = 'bundled:village-after-rain'
export const cloudsOnlyWindWallpaperId = 'bundled:avenue-at-night'
const stillWallpaperId = 'bundled:moss-roof-hamlet'
const windReactiveWallpapers = new Set([
  forestWallpaperId, villageWallpaperId, 'bundled:cedar-path', 'bundled:pine-footpath', 'bundled:coastal-train',
  'bundled:evening-ferry', 'bundled:pine-at-the-shore', 'bundled:figure-by-the-sea', 'bundled:valley-through-leaves',
  'bundled:moonlit-rooftop-rendezvous', 'bundled:conan-night-chase',
  'bundled:roofs-in-the-clouds', 'bundled:castle-at-blue-hour', 'bundled:stone-village-square',
  'bundled:avenue-under-soft-clouds', 'bundled:watching-the-reservoir', 'bundled:conan-coastal-platform',
  'bundled:doraemon-treetop-picnic', 'bundled:valley-from-above', 'bundled:meadow-between-ridges',
  cloudsOnlyWindWallpaperId, 'bundled:islands-in-blue',
  'bundled:last-light-on-rocks', 'bundled:arms-open-above-valley', 'bundled:doraemon-paper-planes',
  'bundled:doraemon-city-flight', 'bundled:conan-sunlit-kick', 'bundled:terraces-in-the-mist',
  'bundled:temple-in-mist',
])
const stillWallpapers = new Set([stillWallpaperId, ...newProWallpapers.map(([id]) => 'bundled:' + id)])
const animatedWallpaperIds = new Set(themes.map(({ wallpaper }) => wallpaper?.assetId).filter((id) => id && !stillWallpapers.has(id)))
export const animatedWallpaperSizes = {
  [forestWallpaperId]: [1672, 941],
  [lanternWallpaperId]: [1881, 836],
  [villageWallpaperId]: [1672, 941],
  'bundled:islands-in-blue': [1672, 941],
  'bundled:cedar-path': [1672, 941],
  'bundled:pine-footpath': [1672, 941],
  'bundled:coastal-train': [1672, 941],
  'bundled:evening-ferry': [1672, 941],
  'bundled:pine-at-the-shore': [1600, 900],
}

const suggestedWeather = {
  [forestWallpaperId]: { backdrop: 'rain', speed: 'slow', strength: 'subtle', windSpeed: 'slow', liveWallpaper: true },
  [lanternWallpaperId]: { backdrop: 'rain', speed: 'slow', strength: 'subtle', windSpeed: 'slow', liveWallpaper: true },
  [villageWallpaperId]: { backdrop: 'rain', speed: 'slow', strength: 'subtle', windSpeed: 'slow', liveWallpaper: true },
  'bundled:islands-in-blue': { liveWallpaper: true, windSpeed: 'slow' },
  [cloudsOnlyWindWallpaperId]: { liveWallpaper: true, windSpeed: 'slow' },
  'bundled:cedar-path': { windSpeed: 'slow', liveWallpaper: true },
  'bundled:pine-footpath': { windSpeed: 'normal', liveWallpaper: true },
  'bundled:coastal-train': { windSpeed: 'normal', liveWallpaper: true },
  'bundled:evening-ferry': { liveWallpaper: true },
  'bundled:pine-at-the-shore': { liveWallpaper: true },
  'bundled:figure-by-the-sea': { windSpeed: 'normal', liveWallpaper: true },
  'bundled:valley-through-leaves': { windSpeed: 'slow', liveWallpaper: true },
  'bundled:moonlit-rooftop-rendezvous': { windSpeed: 'normal', liveWallpaper: true },
  'bundled:conan-night-chase': { windSpeed: 'normal', liveWallpaper: true },
  'bundled:summit-view': { backdrop: 'snow', speed: 'slow', strength: 'subtle', windSpeed: 'normal', liveWallpaper: true },
}

export function suggestedEffects(background) {
  const id = background?.type === 'image' && background.assetId
  return isAnimatedWallpaperId(id) ? readEffects(suggestedWeather[id] ?? { liveWallpaper: true }) : null
}

export function isAnimatedWallpaperId(id) {
  return animatedWallpaperIds.has(id)
}

export function supportsLiveWallpaper(background) {
  return background?.type === 'image' && isAnimatedWallpaperId(background.assetId)
}

export function supportsWallpaperRain(id) {
  return id === forestWallpaperId || id === lanternWallpaperId || id === villageWallpaperId
}

export function liveWallpaperEnabled(background, effects) {
  return supportsLiveWallpaper(background)
    && (effects?.liveWallpaper ?? (windReactiveWallpapers.has(background.assetId) && Boolean(effects?.windSpeed)))
}

const option = (values, value, fallback) => values.includes(value) ? value : fallback
const themeId = (value, fallback = defaultThemeId) => isThemeId(value) ? value : fallback
const time = (value, fallback) => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback

export function readEffects(input) {
  return {
    backdrop: option(backdropEffects, input?.backdrop, 'none'),
    text: option(entryEffects, input?.text, 'none'),
    widget: option(entryEffects, input?.widget, 'none'),
    speed: option(effectSpeeds, input?.speed, 'normal'),
    strength: option(effectStrengths, input?.strength, 'normal'),
    finish: input?.finish === 'loop' ? 'loop' : 'once',
    ...(effectSpeeds.includes(input?.windSpeed) && { windSpeed: input.windSpeed }),
    ...(typeof input?.liveWallpaper === 'boolean' && { liveWallpaper: input.liveWallpaper }),
    ...(input?.suggestionSeen === true && { suggestionSeen: true }),
  }
}

export function hasEffects(effects) {
  return Boolean(effects && (effects.windSpeed || effects.liveWallpaper
    || [effects.backdrop, effects.text, effects.widget].some((effect) => effect && effect !== 'none')))
}

export const hasEffectChoice = (effects) => Boolean(effects?.suggestionSeen || hasEffects(effects))

export function readSchedule(input) {
  return {
    mode: option(['off', 'dayNight', 'custom'], input?.mode, 'off'),
    day: time(input?.day, '07:00'),
    night: time(input?.night, '19:00'),
    dayThemeId: themeId(input?.dayThemeId),
    nightThemeId: themeId(input?.nightThemeId, 'coastal-train'),
    rules: Array.isArray(input?.rules) ? input.rules.slice(0, scheduleLimit).filter(Boolean).map((rule) => ({
      start: time(rule.start, '08:00'),
      end: time(rule.end, '18:00'),
      themeId: themeId(rule.themeId),
    })) : [],
  }
}

export function scheduledThemeId(schedule, date = new Date()) {
  const now = date.getHours() * 60 + date.getMinutes()
  function inside(start, end) {
    const minutes = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3))
    const from = minutes(start)
    const to = minutes(end)
    if (from === to) return false
    return from < to ? now >= from && now < to : now >= from || now < to
  }
  if (schedule.mode === 'dayNight') {
    return inside(schedule.day, schedule.night) ? schedule.dayThemeId : schedule.nightThemeId
  }
  if (schedule.mode === 'custom') {
    return schedule.rules.find(({ start, end }) => inside(start, end))?.themeId ?? defaultThemeId
  }
  return null
}
