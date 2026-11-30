export const weatherOrigin = 'https://api.open-meteo.com'
export const weatherKey = 'localWeather'
export const cityWeatherKey = 'localWeatherCities'
export const weatherInterval = 30 * 60_000
const retryInterval = 5 * 60_000

export const weatherCities = {
  'ho-chi-minh': { label: 'weatherHoChiMinh', latitude: 10.82, longitude: 106.63 },
  tokyo: { label: 'weatherTokyo', latitude: 35.68, longitude: 139.69 },
  singapore: { label: 'weatherSingapore', latitude: 1.29, longitude: 103.85 },
  paris: { label: 'weatherParis', latitude: 48.86, longitude: 2.35 },
  london: { label: 'weatherLondon', latitude: 51.51, longitude: -0.13 },
  'new-york': { label: 'weatherNewYork', latitude: 40.71, longitude: -74.01 },
}

export function forecastUrl(locations) {
  const url = new URL('/v1/forecast', weatherOrigin)
  url.search = new URLSearchParams({
    latitude: locations.map(({ latitude }) => latitude.toFixed(2)).join(','),
    longitude: locations.map(({ longitude }) => longitude.toFixed(2)).join(','),
    current: 'temperature_2m,weather_code,is_day',
  })
  return url
}

export function readCurrentWeather(record) {
  const current = record?.current
  const temperature = current?.temperature_2m
  const code = current?.weather_code
  return Number.isFinite(temperature) && Number.isInteger(code)
    ? { temperature: Math.round(temperature), code, day: current.is_day !== 0 } : null
}

export function readLocalWeather(record) {
  if (!record || (record.location && record.location !== 'local') || record.enabled === false) return null
  if (record.location === 'local' || record.enabled === true) {
    return {
      location: 'local',
      current: record.current ?? record.forecast?.now ?? null,
      error: record.error ?? null,
      nextTry: Number.isFinite(record.nextTry) ? record.nextTry : 0,
    }
  }
  return null
}

function locate() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(({ coords }) => resolve(coords), reject, {
      enableHighAccuracy: false, maximumAge: 10 * 60_000, timeout: 10_000,
    })
  })
}

async function fetchWeather(locations) {
  const response = await fetch(forecastUrl(locations), { credentials: 'omit', signal: AbortSignal.timeout(12_000) })
  if (!response.ok) throw new Error('Weather request failed')
  return response.json()
}

export function disableLocalWeather() {
  return navigator.locks.request(weatherKey, () => chrome.storage.local.remove(weatherKey))
}

export function refreshLocalWeather(enable = false) {
  return navigator.locks.request(weatherKey, async () => {
    const values = await chrome.storage.local.get(weatherKey)
    const saved = readLocalWeather(values[weatherKey])
    if (!enable && (!saved || saved.error === 'weatherDenied' || saved.nextTry > Date.now())) return
    let current = saved?.current ?? null
    let error = null
    let located = false
    try {
      const coords = await locate()
      located = true
      const updated = readCurrentWeather(await fetchWeather([coords]))
      if (!updated) throw new Error('Invalid current weather')
      current = updated
    } catch (problem) {
      error = located ? 'weatherUnavailable' : problem?.code === 1 ? 'weatherDenied' : 'weatherLocationError'
    }
    await chrome.storage.local.set({
      [weatherKey]: { location: 'local', current, error, nextTry: Date.now() + (error ? retryInterval : weatherInterval) },
    })
  })
}

export function refreshCityWeather() {
  return navigator.locks.request(cityWeatherKey, async () => {
    const { [cityWeatherKey]: saved } = await chrome.storage.local.get(cityWeatherKey)
    if (saved?.nextTry > Date.now()) return
    const cities = Object.entries(weatherCities)
    let current = saved?.current ?? {}
    let error = false
    try {
      const result = await fetchWeather(cities.map(([, city]) => city))
      if (!Array.isArray(result) || result.length !== cities.length) throw new Error('Invalid city weather')
      const updates = {}
      for (const [index, [id]] of cities.entries()) {
        const point = readCurrentWeather(result[index])
        if (point) updates[id] = point
        else error = true
      }
      current = { ...current, ...updates }
    } catch {
      error = true
    }
    await chrome.storage.local.set({
      [cityWeatherKey]: { current, error, nextTry: Date.now() + (error ? retryInterval : weatherInterval) },
    })
  })
}
