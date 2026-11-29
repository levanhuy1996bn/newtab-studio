import { useEffect, useState } from 'react'
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, MapPin, Moon, Sun } from 'lucide-react'
import { t } from './i18n.js'
import { disableWeather, readWeather, refreshWeather, weatherKey } from './weather.js'

function condition(code, day) {
  if (code === 0) return [day ? Sun : Moon, 'weatherClear']
  if (code < 3) return [day ? CloudSun : Cloud, 'weatherPartlyCloudy']
  if (code === 3) return [Cloud, 'weatherCloudy']
  if (code === 45 || code === 48) return [CloudFog, 'weatherFog']
  if (code >= 95) return [CloudLightning, 'weatherThunder']
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return [CloudSnow, 'weatherSnow']
  return [CloudRain, 'weatherRain']
}

function WeatherIcon({ point }) {
  const [Icon] = condition(point.code, point.day)
  return <Icon aria-hidden="true" className="weather-icon" />
}

export function Weather({ language, live, sample }) {
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!live || !globalThis.chrome?.storage?.local) return
    let active = true
    const update = (value) => { if (active) setState(value ?? null) }
    function onStorage(changes, area) {
      if (area === 'local' && changes[weatherKey]) update(changes[weatherKey].newValue)
    }
    function check() {
      if (!document.hidden) void refreshWeather().then(update).catch(() => {})
    }
    chrome.storage.onChanged.addListener(onStorage)
    void readWeather().then(update).then(check).catch(() => {})
    const timer = window.setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      chrome.storage.onChanged.removeListener(onStorage)
    }
  }, [live])

  async function change() {
    setBusy(true)
    setError(null)
    try {
      if (state?.enabled) {
        await disableWeather()
        setState(null)
      } else setState(await refreshWeather(true))
    } catch {
      setError('weatherUnavailable')
    } finally {
      setBusy(false)
    }
  }

  if (sample) return <div className="weather-current">
    <div>
      <p className="weather-location"><MapPin size={14} aria-hidden="true" /> {t('starterWeatherExample', language)}</p>
      <p>{t('weatherPartlyCloudy', language)}</p>
    </div>
    <WeatherIcon point={{ code: 2, day: true }} />
    <strong>28°</strong>
  </div>
  if (!live) return <p className="widget-muted">{t('weatherHint', language)}</p>
  const problem = error ?? state?.error
  const forecast = state?.forecast
  const hours = new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-US', { hour: 'numeric', minute: '2-digit' })
  return <div className="weather-content">
    {forecast ? <>
      <div className="weather-current">
        <div>
          <p className="weather-location"><MapPin size={14} aria-hidden="true" /> {t('weatherLocal', language)}</p>
          <p>{t(condition(forecast.now.code, forecast.now.day)[1], language)}</p>
        </div>
        <WeatherIcon point={forecast.now} />
        <strong>{forecast.now.temperature}°</strong>
      </div>
      {forecast.next.length > 0 && <ul className="weather-hours">
        {[forecast.now, ...forecast.next].map((point, index) => <li key={point.time}>
          <span>{index === 0 ? t('weatherNow', language) : hours.format(point.time * 1000)}</span>
          <WeatherIcon point={point} />
          <strong>{point.temperature}°</strong>
        </li>)}
      </ul>}
    </> : <p className="widget-muted">{t('weatherHint', language)}</p>}
    {problem && <p className="widget-muted" role="status">{t(problem, language)}{forecast && ' ' + t('weatherSaved', language)}</p>}
    {state?.enabled && !forecast && !problem && <p className="widget-muted" role="status">{t('working', language)}</p>}
    <div className="weather-footer">
      <button type="button" disabled={busy} onClick={() => void change()}>
        {t(busy ? 'working' : state?.enabled ? 'weatherDisable' : 'weatherEnable', language)}
      </button>
      {forecast && <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>}
    </div>
  </div>
}
