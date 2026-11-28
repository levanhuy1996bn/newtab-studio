export const weatherOrigin = 'https://api.open-meteo.com'
export const weatherKey = 'localWeather'
export const weatherInterval = 30 * 60_000

export function forecastUrl(latitude, longitude) {
  const url = new URL('/v1/forecast', weatherOrigin)
  const fields = 'temperature_2m,weather_code,is_day'
  url.search = new URLSearchParams({
    latitude: latitude.toFixed(2), longitude: longitude.toFixed(2),
    current: fields, hourly: fields, forecast_hours: '16', timeformat: 'unixtime',
  })
  return url
}

export function readForecast({ current, hourly }) {
  const point = (time, temperature, code, day) =>
    Number.isFinite(time) && Number.isFinite(temperature) && Number.isInteger(code)
      ? { time, temperature: Math.round(temperature), code, day: day !== 0 } : null
  const now = point(current?.time, current?.temperature_2m, current?.weather_code, current?.is_day)
  if (!now || !Array.isArray(hourly?.time)) throw new Error('Invalid forecast')
  const next = hourly.time.flatMap((time, index) => {
    const item = point(time, hourly.temperature_2m?.[index], hourly.weather_code?.[index], hourly.is_day?.[index])
    return item && time > now.time ? [item] : []
  }).filter((_, index) => index % 3 === 2).slice(0, 4)
  return { now, next }
}

function locate() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(({ coords }) => resolve(coords), reject, {
      enableHighAccuracy: false, maximumAge: 10 * 60_000, timeout: 10_000,
    })
  })
}

export async function readWeather() {
  const records = await chrome.storage.local.get(weatherKey)
  return records[weatherKey]
}

export function disableWeather() {
  return navigator.locks.request(weatherKey, () => chrome.storage.local.remove(weatherKey))
}

export function refreshWeather(enable = false) {
  return navigator.locks.request(weatherKey, async () => {
    const saved = await readWeather()
    if ((!enable && !saved?.enabled) || (saved?.enabled && saved.nextTry > Date.now())) return saved
    let forecast = saved?.forecast ?? null
    let error = null
    let located = false
    try {
      const { latitude, longitude } = await locate()
      located = true
      const response = await fetch(forecastUrl(latitude, longitude), {
        credentials: 'omit', signal: AbortSignal.timeout(12_000),
      })
      if (!response.ok) throw new Error('Weather request failed')
      forecast = readForecast(await response.json())
    } catch (problem) {
      error = located ? 'weatherUnavailable' : problem?.code === 1 ? 'weatherDenied' : 'weatherLocationError'
    }
    const state = {
      enabled: Boolean(located || saved?.enabled), forecast, error,
      nextTry: Date.now() + (error ? 5 * 60_000 : weatherInterval),
    }
    await chrome.storage.local.set({ [weatherKey]: state })
    return state
  })
}
