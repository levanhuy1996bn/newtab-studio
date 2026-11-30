import { useEffect, useState } from 'react'
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Info, Moon, Navigation, Sun, X } from 'lucide-react'
import { t } from './i18n.js'
import { cityWeatherKey, disableLocalWeather, readLocalWeather, refreshCityWeather, refreshLocalWeather, weatherCities, weatherKey } from './weather.js'

function condition(code, day) {
  if (code === 0) return [day ? Sun : Moon, 'weatherClear']
  if (code < 3) return [day ? CloudSun : Cloud, 'weatherPartlyCloudy']
  if (code === 3) return [Cloud, 'weatherCloudy']
  if (code === 45 || code === 48) return [CloudFog, 'weatherFog']
  if (code >= 95) return [CloudLightning, 'weatherThunder']
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return [CloudSnow, 'weatherSnow']
  return [CloudRain, 'weatherRain']
}

export function WeatherCredit({ language }) {
  const name = t('weatherDataSource', language)
  return <a className="weather-credit" aria-label={name} title={name} href="https://open-meteo.com/en/license"
    target="_blank" rel="noreferrer"><Info size="1.1em" aria-hidden="true" /></a>
}

function WeatherValue({ point, language }) {
  if (!point) return <span className="weather-missing" aria-label={t('weatherUnavailable', language)}>—</span>
  const [Icon, label] = condition(point.code, point.day)
  const description = t(label, language)
  return <span className="weather-value" title={description}>
    <Icon aria-hidden="true" />
    <span className="sr-only">{description}</span>
    <strong>{point.temperature}°</strong>
  </span>
}

const sampleLocal = { temperature: 28, code: 2, day: true }
const sampleCities = Object.fromEntries(Object.keys(weatherCities).map((id, index) => [id, {
  temperature: [30, 12, 31, 9, 8, 7][index], code: [2, 0, 61, 3, 3, 0][index], day: true,
}]))

export function Weather({ language, live, sample }) {
  const [state, setState] = useState({})
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!live || sample || !globalThis.chrome?.storage?.local) return
    const keys = [weatherKey, cityWeatherKey]
    const updated = new Set()
    let active = true
    function onStorage(changes, area) {
      if (area !== 'local') return
      for (const key of keys) {
        if (!changes[key]) continue
        updated.add(key)
        setState((previous) => ({ ...previous, [key]: changes[key].newValue }))
      }
    }
    function check() {
      if (document.hidden) return
      void refreshCityWeather().catch(() => {})
      void refreshLocalWeather().catch(() => {})
    }
    chrome.storage.onChanged.addListener(onStorage)
    void chrome.storage.local.get(keys).then((records) => {
      if (!active) return
      setState((previous) => ({
        ...previous, ...Object.fromEntries(keys.filter((key) => !updated.has(key)).map((key) => [key, records[key]])),
      }))
      check()
    }).catch(() => {})
    const timer = window.setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      chrome.storage.onChanged.removeListener(onStorage)
    }
  }, [live, sample])

  async function changeLocation(enable) {
    setPending(true)
    setFailed(false)
    try {
      if (enable) await refreshLocalWeather(true)
      else await disableLocalWeather()
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  if (!sample && !live) return <p className="widget-muted">{t('weatherHint', language)}</p>
  const local = sample ? { current: sampleLocal } : readLocalWeather(state[weatherKey])
  const cities = sample ? { current: sampleCities } : state[cityWeatherKey]
  const locationError = failed ? 'weatherUnavailable' : local?.error
  const localLabel = t('weatherLocal', language)
  return <div className="weather-content" aria-busy={pending || undefined}>
    <div className="weather-local-row">
      {sample || local?.current && !locationError
        ? <span className="weather-local-label"><Navigation aria-hidden="true" />{localLabel}</span>
        : <button type="button" className="weather-location-enable" onClick={() => void changeLocation(true)}
          disabled={pending} title={t('weatherLocationHint', language)} aria-label={t('weatherEnableLocation', language)}>
          <Navigation aria-hidden="true" />{localLabel}
        </button>}
      <WeatherValue point={local?.current} language={language} />
      {live && !sample && local && <button type="button" className="weather-location-disable" disabled={pending}
        onClick={() => void changeLocation(false)} title={t('weatherDisableLocation', language)}
        aria-label={t('weatherDisableLocation', language)}><X aria-hidden="true" /></button>}
    </div>
    {locationError && <p className="widget-muted" role="status">{t(locationError, language)}
      {local?.current && ' ' + t('weatherSaved', language)}</p>}
    <ul className="weather-city-list" aria-label={t('weatherCities', language)}>
      {Object.entries(weatherCities).map(([id, { label }]) => <li key={id} data-weather-city={id}>
        <span>{t(label, language)}</span>
        <WeatherValue point={cities?.current?.[id]} language={language} />
      </li>)}
    </ul>
    {cities?.error && <p className="widget-muted" role="status">{t('weatherUnavailable', language)}
      {Object.keys(cities.current).length > 0 && ' ' + t('weatherSaved', language)}</p>}
  </div>
}
