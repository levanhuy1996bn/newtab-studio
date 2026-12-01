import { createContext, useContext, useState } from 'react'
import { t } from './i18n.js'
import { countdownAppearances, countdownIsSoon, eventTime, eventTimeLeft, readWidget } from './widgetModel.js'

export const CountdownSaveContext = createContext(null)

export function countdownTitle(config, language, sample = false) {
  return config.title || t(config.newYearSample ? 'shareNewYear' : sample ? 'starterCountdownExample' : 'widget_eventCountdown', language)
}

export function CountdownFields({ config, language, onChange, disabled, showTitle, required, showAppearance = true }) {
  return <div className="countdown-fields">
    {showTitle && <label className="text-field">{t('countdownTitle', language)}
      <input type="text" value={config.title} maxLength={60} disabled={disabled}
        placeholder={config.newYearSample ? t('shareNewYear', language) : undefined}
        onChange={(event) => onChange({ title: event.target.value, newYearSample: false })} />
    </label>}
    <label className="text-field">{t('countdownDate', language)}
      <input type="date" value={config.date} max="9999-12-31" disabled={disabled} required={required}
        onChange={(event) => onChange({ date: event.target.value })} />
    </label>
    <label className="text-field">{t('countdownTime', language)}
      <input type="time" value={config.time} disabled={disabled} onChange={(event) => onChange({ time: event.target.value })} />
    </label>
    {showAppearance && <label className="text-field">{t('countdownAppearance', language)}
      <select value={config.appearance} disabled={disabled} onChange={(event) => onChange({ appearance: event.target.value })}>
        {countdownAppearances.map((appearance) => <option key={appearance} value={appearance}>{t('countdown_' + appearance, language)}</option>)}
      </select>
    </label>}
  </div>
}

export function Countdown({ id, config, language, now, live, sample }) {
  const save = useContext(CountdownSaveContext)
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const target = eventTime(config)
  const title = countdownTitle(config, language, sample)
  const fields = draft ?? config

  async function submit(event) {
    event.preventDefault()
    const next = readWidget('eventCountdown', fields)
    if (busy || !next.date) return
    setBusy(true)
    setError(false)
    const saved = await save(id, next)
    setBusy(false)
    if (saved) setDraft(null)
    else setError(true)
  }

  if (live && save && !target) return <form className="countdown-editor" onSubmit={submit}>
    <h3>{title}</h3>
    <CountdownFields config={fields} language={language} disabled={busy} showTitle required showAppearance={false}
      onChange={(values) => setDraft((current) => ({ ...(current ?? config), ...values }))} />
    <div className="countdown-actions">
      <button type="submit" disabled={busy || !fields.date}>{t(busy ? 'working' : 'widgetSaveTab', language)}</button>
    </div>
    {error && <p role="alert">{t('widgetSaveError', language)}</p>}
  </form>

  const example = !target
  const previewTarget = target ?? new Date(+now + 14 * 86400_000)
  const [days, ...rest] = eventTimeLeft(+previewTarget, +now)
  const locale = language === 'vi' ? 'vi-VN' : 'en-US'
  const done = previewTarget <= now
  const soon = countdownIsSoon(previewTarget, now)
  const dayCount = <div className="countdown-days">
    <strong>{days.toLocaleString(locale)}</strong> {t(days === 1 ? 'countdownDay' : 'countdownDays', language)}
  </div>
  const clock = rest.map((value) => String(value).padStart(2, '0')).join(':')
  const doneLabel = <p className="countdown-done" role="status">{t('countdownDone', language)}</p>
  const dateLabel = example ? <span className="countdown-date">{t('countdownExample', language)}</span>
    : <time className="countdown-date" dateTime={target.toISOString()}>
      {new Intl.DateTimeFormat(locale, { dateStyle: 'medium', ...(config.time && { timeStyle: 'short' }) }).format(target)}
    </time>
  const alert = soon && <span className="countdown-alert">{t('countdownSoon', language)}</span>

  if (config.appearance === 'ring') return <div className="countdown-ring-layout">
    <div className="countdown-ring" data-soon={soon || undefined}>
      <h3 title={title}>{title}</h3>
      {done ? doneLabel : <div role="timer">{dayCount}<span className="countdown-clock">{clock}</span></div>}
    </div>
    {alert}
  </div>

  if (config.appearance === 'calendar') return <div className="countdown-calendar" data-soon={soon || undefined}>
    <div className="countdown-calendar-top">
      {new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(previewTarget)}
    </div>
    <div className="countdown-calendar-body">
      {done ? doneLabel : <div role="timer">{dayCount}</div>}
      <div className="countdown-calendar-details">
        <h3>{title}</h3>
        {!done && <span className="countdown-clock">{clock}</span>}
        {dateLabel}
      </div>
    </div>
    {alert}
  </div>

  return <div className="countdown-content" data-soon={soon || undefined}>
    <h3>{title}</h3>
    <div className="countdown-date-row">{alert}{dateLabel}</div>
    {done ? doneLabel : <div role="timer">
      {dayCount}
      <div className="countdown-units">{rest.map((value, index) => (
        <span key={index}>{String(value).padStart(2, '0')} {t(['countdownHourUnit', 'countdownMinuteUnit', 'countdownSecondUnit'][index], language)}</span>
      ))}</div>
    </div>}
  </div>
}
