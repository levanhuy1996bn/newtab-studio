import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, Plus, Search, Trash2 } from 'lucide-react'
import { t } from './i18n.js'
import { loadWidgetData, saveWidgetData, watchStudio } from './studioRepository.js'
import { dailyQuote, localDay } from './typography.js'
import { calendarModel, readWidgetData, transparentWidgets } from './widgetModel.js'
import { Shortcuts } from './Shortcuts.jsx'
import { AnalogDial } from './AnalogClock.jsx'
import { Clock } from './Clock.jsx'
import { useDailyQuoteCatalog } from './useDailyQuoteCatalog.js'
import { Countdown, countdownTitle } from './Countdown.jsx'
import { Weather, WeatherCredit } from './Weather.jsx'
import { YouTube } from './YouTube.jsx'

const localeFor = (language) => language === 'vi' ? 'vi-VN' : 'en-US'

function useNow(interval = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer
    function schedule() {
      window.clearInterval(timer)
      if (!document.hidden) {
        setNow(new Date())
        timer = window.setInterval(() => setNow(new Date()), interval)
      }
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [interval])
  return now
}

function usePersonal(id, kind, live) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    if (!live) return
    let alive = true
    let generation = 0
    async function refresh() {
      const read = ++generation
      try {
        const value = await loadWidgetData(id, kind)
        if (alive && read === generation) {
          setData(value)
          setError((problem) => problem === 'widgetReadError' ? null : problem)
        }
      } catch {
        if (alive && read === generation) setError('widgetReadError')
      }
    }
    const stop = watchStudio((event) => { if (event === 'widget:' + id || event === 'cloud') void refresh() })
    const refreshOnReturn = () => { if (!document.hidden) void refresh() }
    document.addEventListener('visibilitychange', refreshOnReturn)
    void refresh()
    return () => {
      alive = false
      stop()
      document.removeEventListener('visibilitychange', refreshOnReturn)
    }
  }, [id, kind, live])
  async function mutate(operation) {
    if (!live || !data) return false
    setError(null)
    try {
      await saveWidgetData(id, kind, operation)
      return true
    } catch {
      setError('widgetSaveError')
      return false
    }
  }
  return { value: live ? data : readWidgetData(kind), mutate, error }
}

function Analog({ config, language }) {
  const now = useNow(config.seconds ? 1000 : 10000)
  return <AnalogDial config={config} now={now} locale={localeFor(language)} />
}

function Greeting({ config, language }) {
  const now = useNow(10000)
  const hour = now.getHours()
  const greeting = t(hour < 12 ? 'widgetMorning' : hour < 18 ? 'widgetAfternoon' : 'widgetEvening', language)
  return <><strong className="widget-greeting">{greeting}{config.name && ', ' + config.name}</strong>
    <time dateTime={now.toISOString()}>{now.toLocaleDateString(localeFor(language), { dateStyle: 'full' })}</time></>
}

function SearchBox({ language, live }) {
  const [query, setQuery] = useState('')
  const [failed, setFailed] = useState(false)
  async function search(event) {
    event.preventDefault()
    const text = query.trim()
    if (!live || !text) return
    setFailed(false)
    try {
      await chrome.search.query({ text, disposition: 'CURRENT_TAB' })
    } catch {
      setFailed(true)
    }
  }
  return <>
    <form className="widget-form widget-search-form" onSubmit={search}>
      <input type="search" value={query} disabled={!live} aria-label={t('widget_search', language)} maxLength={300}
        onChange={(event) => { setQuery(event.target.value); setFailed(false) }} placeholder={t('widgetSearchHint', language)} />
      <button type="submit" disabled={!live} aria-label={t('widget_search', language)}><Search size={16} aria-hidden="true" /></button>
    </form>
    {failed && <p className="widget-muted" role="alert">{t('widgetSearchFailed', language)}</p>}
  </>
}

function Links({ id, config, language, live }) {
  const personal = usePersonal(id, 'links', live)
  return <Shortcuts {...{ config, language, live, personal }} />
}

function Calendar({ language, live }) {
  const now = useNow(10000)
  const [shift, setShift] = useState(0)
  const date = new Date(now.getFullYear(), now.getMonth() + shift, 1, 12)
  const monday = language === 'vi'
  const model = calendarModel(date, monday)
  const sameMonth = model.year === now.getFullYear() && model.month === now.getMonth()
  const locale = localeFor(language)
  const title = date.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
  return <>
    <div className="widget-calendar-head">
      <button type="button" disabled={!live} aria-label={t('widgetPrevMonth', language)} onClick={() => setShift(shift - 1)}>
        <ArrowLeft size={14} aria-hidden="true" />
      </button>
      <strong>{title}</strong>
      <button type="button" disabled={!live} aria-label={t('widgetNextMonth', language)} onClick={() => setShift(shift + 1)}>
        <ArrowRight size={14} aria-hidden="true" />
      </button>
    </div>
    <div className="widget-calendar" aria-label={title}>
      {Array.from({ length: 7 }, (_, index) => (
        <span key={'d' + index} className="widget-muted">{new Date(2024, 0, 7 + index + Number(monday), 12)
          .toLocaleDateString(locale, { weekday: 'short' })}</span>
      ))}
      {Array.from({ length: model.offset }, (_, index) => <span key={'s' + index} aria-hidden="true" />)}
      {Array.from({ length: model.days }, (_, index) => (
        <span key={index} aria-current={sameMonth && index + 1 === now.getDate() ? 'date' : undefined}>{index + 1}</span>
      ))}
    </div>
  </>
}

function Feedback({ error, value, language }) {
  if (error) return <p role="alert" className="widget-error">{t(error, language)}</p>
  if (!value) return <p className="widget-muted" role="status">{t('widgetLoading', language)}</p>
  return null
}

function Todo({ id, language, live, sample }) {
  const { value, error, mutate } = usePersonal(id, 'todo', live)
  const [input, setInput] = useState('')
  const adding = useRef(false)
  async function add(event) {
    event.preventDefault()
    const text = input.trim()
    if (!text || adding.current) return
    adding.current = true
    const task = { id: crypto.randomUUID(), text, done: false }
    if (await mutate((state) => {
      if (state.tasks.length >= 80) throw new Error('Task limit')
      return { tasks: [...state.tasks, task] }
    })) setInput((current) => current.trim() === text ? '' : current)
    adding.current = false
  }
  if (sample) return <ul className="widget-tasks">
    {['starterTaskExample', 'starterTaskDone'].map((key, index) => <li key={key}>
      <label><input type="checkbox" checked={index === 1} disabled /><span>{t(key, language)}</span></label>
    </li>)}
  </ul>
  return <>
    <Feedback {...{ error, value, language }} />
    <form className="widget-form" onSubmit={add}>
      <input value={input} maxLength={160} disabled={!live || !value || value.tasks.length >= 80}
        onChange={(event) => setInput(event.target.value)} placeholder={t('widgetAddTask', language)} aria-label={t('widgetAddTask', language)} />
      <button type="submit" disabled={!live || !value || value.tasks.length >= 80} aria-label={t('widgetAddTask', language)}><Plus size={16} aria-hidden="true" /></button>
    </form>
    <ul className="widget-tasks">{value?.tasks.map((task) => <li key={task.id}>
      <label><input type="checkbox" checked={task.done} disabled={!live} onChange={(event) => {
        const done = event.target.checked
        void mutate((state) => ({ tasks: state.tasks.map((item) => item.id === task.id ? { ...item, done } : item) }))
      }} />
        <span>{task.text}</span></label>
      <button type="button" disabled={!live} aria-label={t('widgetRemoveTask', language) + ' · ' + task.text}
        onClick={() => void mutate((state) => ({ tasks: state.tasks.filter((item) => item.id !== task.id) }))}>
        <Trash2 size={13} aria-hidden="true" />
      </button>
    </li>)}</ul>
  </>
}

function Notes({ id, language, live, sample }) {
  const { value, error, mutate } = usePersonal(id, 'notes', live)
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  async function save(event) {
    event.preventDefault()
    if (draft === null || saving) return
    setSaving(true)
    if (await mutate(() => ({ text: draft }))) setDraft(null)
    setSaving(false)
  }
  if (sample) return <p className="widget-muted">{t('starterNotesExample', language)}</p>
  return <>
    <Feedback {...{ error, value, language }} />
    <form className="widget-notes" onSubmit={save}>
      <textarea rows={3} maxLength={4000} disabled={!live || !value || saving} value={draft ?? value?.text ?? ''}
        onChange={(event) => setDraft(event.target.value)} placeholder={t('widgetNotesHint', language)} aria-label={t('widget_notes', language)} />
      <button type="submit" disabled={!live || !value || saving || draft === null}>{t('widgetSave', language)}</button>
    </form>
  </>
}

function Quote({ language, live, rotateQuotes, sample }) {
  const catalog = useDailyQuoteCatalog(live)
  const now = useNow(10000)
  const day = localDay(now)
  const [browse, setBrowse] = useState(null)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const body = useRef(null)
  const offset = browse?.day === day ? browse.offset : 0
  const entry = dailyQuote(day + offset, catalog)
  const locale = language === 'vi' ? 1 : 0
  const delay = entry.texts[locale].length > 220 ? 20000 : 12000
  const rotating = live && rotateQuotes && !paused && !hovered && !focused
  const playbackLabel = t(paused ? 'widgetPlayQuotes' : 'widgetPauseQuotes', language)

  function move(step) {
    setBrowse((previous) => ({ day, offset: (previous?.day === day ? previous.offset : 0) + step }))
  }

  useEffect(() => { body.current.scrollTop = 0 }, [entry.id, language])

  useEffect(() => {
    if (!rotating) return
    const timer = window.setTimeout(() => {
      if (!document.hidden && localDay(new Date()) === day) setBrowse({ day, offset: offset + 1 })
    }, delay)
    return () => window.clearTimeout(timer)
  }, [rotating, day, offset, delay, language])

  if (sample) return <div className="widget-quote-carousel">
    <div ref={body} className="widget-quote-body">
      <div className="widget-quote-slide"><blockquote>{t('starterQuoteExample', language)}</blockquote></div>
    </div>
    <div className="widget-quote-controls" aria-hidden="true">
      <button disabled type="button"><ArrowLeft size={14} /></button>
      <button disabled type="button"><ArrowRight size={14} /></button>
    </div>
  </div>

  return <div className="widget-quote-carousel"
    onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHovered(true) }}
    onPointerLeave={() => setHovered(false)}
    onFocus={(event) => setFocused(event.target === body.current || event.target.matches(':focus-visible'))}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
    <div ref={body} className="widget-quote-body" tabIndex={live ? 0 : undefined} role="region"
      aria-label={t('widget_quote', language)} aria-live={live ? (rotating ? 'off' : 'polite') : undefined} aria-atomic={live || undefined}>
      <div key={entry.id} className="widget-quote-slide">
        {entry.references && <cite>{entry.references[locale]}</cite>}
        <blockquote>{entry.texts[locale]}</blockquote>
      </div>
    </div>
    {live && <div className="widget-quote-controls">
      {rotateQuotes && <span className="widget-quote-progress" aria-hidden="true">
        {rotating && <i key={day + ':' + offset + ':' + language} style={{ '--quote-delay': delay + 'ms' }} />}
      </span>}
      <button type="button" className="widget-quote-playback" aria-label={playbackLabel} title={playbackLabel}
        onClick={() => {
          if (paused) setFocused(false)
          setPaused(!paused)
        }} hidden={!rotateQuotes}>
        {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
      </button>
      <button type="button" aria-label={t('widgetPreviousQuote', language)} title={t('widgetPreviousQuote', language)}
        onClick={() => move(-1)}><ArrowLeft size={14} aria-hidden="true" /></button>
      <button type="button" aria-label={t('widgetNextQuote', language)} title={t('widgetNextQuote', language)}
        onClick={() => move(1)}><ArrowRight size={14} aria-hidden="true" /></button>
    </div>}
  </div>
}

function EventCountdown(props) {
  const now = useNow()
  return <Countdown {...props} now={now} />
}

const views = {
  digital: Clock, analog: Analog, greeting: Greeting, search: SearchBox, links: Links,
  calendar: Calendar, todo: Todo, notes: Notes, quote: Quote,
  eventCountdown: EventCountdown, weather: Weather, youtube: YouTube,
}

export function Widget({ layer, language, live = false, rotateQuotes = false, sample = false, inert }) {
  const { id, props: { kind, config, surface, color, surfaceOpacity } } = layer
  const View = views[kind]
  return <section className="widget-card" data-widget-kind={kind} data-surface={surface} data-live={live} inert={inert}
    data-countdown-style={kind === 'eventCountdown' ? config.appearance : undefined}
    data-plain={transparentWidgets.has(kind) || undefined}
    style={{ '--widget-color': color, '--widget-surface-opacity': surfaceOpacity === undefined ? undefined : `${surfaceOpacity}%` }}
    aria-label={kind === 'eventCountdown' ? countdownTitle(config, language, sample) : config.title || t('widget_' + kind, language)}>
    {kind !== 'eventCountdown' && kind !== 'links' && (config.title || !['analog', 'greeting', 'digital'].includes(kind)) &&
      <h3 className={kind === 'weather' ? 'weather-heading' : undefined}>{config.title || t('widget_' + kind, language)}
        {kind === 'weather' && live && !sample && <WeatherCredit language={language} />}</h3>}
    <View key={kind === 'youtube' ? config.videoId + ':' + live : undefined}
      {...{ id, kind, config, language, live, rotateQuotes, sample }} />
  </section>
}

export function WidgetFlow({ layers, language, live = false, rotateQuotes = false, visibleIds, sample = false,
  inert, edit, className = '' }) {
  if (!layers.length) return null
  return <section className={`widget-flow ${className}`} aria-label={t('widgets', language)} inert={inert}>
    {layers.map((layer) => <div key={layer.id} data-widget-id={layer.id} hidden={visibleIds && !visibleIds.has(layer.id)}
      {...(edit && { role: 'button', tabIndex: 0, 'aria-pressed': edit.selected.includes(layer.id),
        'aria-label': layer.props.config.title || t('widget_' + layer.props.kind, language),
        draggable: true,
        onDragStart: (event) => {
          event.dataTransfer.setData('application/x-mango-widget', layer.id)
          event.dataTransfer.effectAllowed = 'move'
        },
        onDragOver: (event) => {
          if (event.dataTransfer.types.includes('application/x-mango-widget')) event.preventDefault()
        },
        onDrop: (event) => {
          if (!event.dataTransfer.types.includes('application/x-mango-widget')) return
          event.preventDefault()
          edit.reorder(event.dataTransfer.getData('application/x-mango-widget'), layer.id)
        },
        onClick: () => edit.choose(layer.id), onKeyDown: (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            edit.choose(layer.id)
          }
        } })}
      style={{ opacity: layer.opacity / 100 }}>
      <Widget layer={layer} language={language} inert={edit ? true : undefined}
        sample={sample === 'share' && visibleIds && !visibleIds.has(layer.id) ? 'share-local' : sample}
        live={live && (!['weather', 'youtube'].includes(layer.props.kind) || !visibleIds || visibleIds.has(layer.id))}
        rotateQuotes={rotateQuotes && (!visibleIds || visibleIds.has(layer.id))} />
    </div>)}
  </section>
}
