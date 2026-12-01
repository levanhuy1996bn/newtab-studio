import { youtubeIdPattern } from './youtube.js'

const heading = { title: '' }
export const analogFaces = ['ivory', 'midnight', 'sage', 'copper']
export const analogMarkings = ['numbers', 'ticks', 'dots']

export const widgetRegistry = {
  digital: { size: [320, 142], defaults: { ...heading, hourCycle: '24', seconds: false } },
  analog: { size: [210, 210], defaults: { ...heading, seconds: true, face: 'ivory', markings: 'numbers' } },
  greeting: { size: [360, 156], defaults: { ...heading, name: '' } },
  search: { size: [460, 114], defaults: heading },
  links: { size: [330, 160], defaults: { ...heading, links: [] } },
  calendar: { size: [335, 300], defaults: heading },
  todo: { size: [340, 250], defaults: heading },
  notes: { size: [340, 228], defaults: heading },
  quote: { size: [350, 144], defaults: heading },
  eventCountdown: { size: [358, 238], defaults: { ...heading, date: '', time: '', appearance: 'gradient' } },
  weather: { size: [374, 218], defaults: heading },
  youtube: { size: [530, 350], defaults: { ...heading, videoId: '' } },
}

export const widgetKinds = Object.keys(widgetRegistry)
export const transparentWidgets = new Set(['digital', 'greeting', 'analog', 'search', 'links'])
export const countdownAppearances = ['gradient', 'ring', 'calendar']
export const countdownLimit = 3
export const widgetLimits = { eventCountdown: countdownLimit, youtube: 1 }

const trim = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : ''
export const shortcutLimit = 12
export const shortcutGroupLimit = 12
export const shortcutGroupNameLimit = 40
export const shortcutSources = ['manual', 'frequent', 'recent']

export function httpUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return null
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

export function readShortcut(link) {
  const url = httpUrl(link?.url)
  return url ? { url, label: trim(link.label, 40) || new URL(url).hostname } : null
}

function readShortcuts(links, limit) {
  const byUrl = new Map()
  for (const entry of links) {
    const link = readShortcut(entry)
    if (link && !byUrl.has(link.url)) byUrl.set(link.url, link)
    if (byUrl.size === limit) break
  }
  return [...byUrl.values()]
}

export function shortcutGroupName(value) {
  return trim(value, shortcutGroupNameLimit).normalize('NFC')
}

function readShortcutData(data) {
  const value = {
    source: shortcutSources.includes(data?.source) ? data.source : 'manual',
    links: Array.isArray(data?.links) ? readShortcuts(data.links, shortcutLimit) : null,
  }
  if (!Array.isArray(data?.groups)) return value
  const groups = new Map()
  const names = new Set()
  for (const group of data.groups) {
    const name = shortcutGroupName(group?.name)
    const key = name.toLowerCase()
    const id = group?.id
    if (!name || names.has(key) || typeof id !== 'string' || !/^[\w-]{1,64}$/.test(id) || groups.has(id)) continue
    names.add(key)
    groups.set(id, { id, name, links: readShortcuts(Array.isArray(group.links) ? group.links : [], shortcutLimit) })
    if (groups.size === shortcutGroupLimit) break
  }
  if (groups.size) value.groups = [...groups.values()]
  if (groups.has(data.activeGroupId)) value.activeGroupId = data.activeGroupId
  return value
}

export function historyShortcuts(items, source) {
  const recentFirst = (a, b) => (b.lastVisitTime ?? 0) - (a.lastVisitTime ?? 0)
  const sorted = [...items].sort(source === 'frequent'
    ? (a, b) => (b.visitCount ?? 0) - (a.visitCount ?? 0) || recentFirst(a, b)
    : recentFirst)
  return readShortcuts(sorted.map(({ url, title }) => ({ url, label: title })), 8)
}

export function readWidget(kind, input) {
  if (!Object.hasOwn(widgetRegistry, kind)) return null
  const defaults = widgetRegistry[kind].defaults
  const value = input ?? {}
  const title = trim(value.title, 60)
  const config = { ...defaults, title }
  if (kind === 'digital') config.hourCycle = value.hourCycle === '12' ? '12' : '24'
  if (kind === 'digital' || kind === 'analog') config.seconds = typeof value.seconds === 'boolean' ? value.seconds : defaults.seconds
  if (kind === 'analog') {
    config.face = analogFaces.includes(value.face) ? value.face : defaults.face
    config.markings = analogMarkings.includes(value.markings) ? value.markings : defaults.markings
  }
  if (kind === 'greeting') config.name = trim(value.name, 36)
  if (kind === 'links' && Array.isArray(value.links)) {
    config.links = value.links.slice(0, shortcutLimit).flatMap((link) => {
      const url = httpUrl(link?.url)
      return url ? [{ url, label: trim(link.label, 40) || new URL(url).hostname }] : []
    })
  }
  if (kind === 'eventCountdown') {
    if (!title && value.newYearSample === true) config.newYearSample = true
    if (countdownAppearances.includes(value.appearance)) config.appearance = value.appearance
    if (typeof value.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.date)) {
      const date = new Date(value.date)
      if (Number.isFinite(+date) && date.toISOString().slice(0, 10) === value.date) config.date = value.date
    }
    if (typeof value.time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.time)) config.time = value.time
  }
  if (kind === 'youtube' && typeof value.videoId === 'string' && youtubeIdPattern.test(value.videoId)) {
    config.videoId = value.videoId
  }
  return config
}

export function eventTime(config) {
  return config.date ? new Date(config.date + 'T' + (config.time || '00:00')) : null
}

export function countdownIsSoon(target, now) {
  const remaining = target - now
  return remaining > 0 && remaining <= 3 * 86400_000
}

export function eventTimeLeft(target, now) {
  const seconds = Math.max(0, Math.ceil((target - now) / 1000))
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
}

export function hasClockWidget(canvas) {
  return Boolean(canvas?.layers.some((layer) => layer.type === 'widget' && !layer.hidden
    && ['digital', 'analog'].includes(layer.props.kind)))
}

export function calendarModel(date, mondayFirst) {
  const year = date.getFullYear()
  const month = date.getMonth()
  const weekday = new Date(year, month, 1, 12).getDay()
  const offset = (weekday + (mondayFirst ? 6 : 0)) % 7
  const days = new Date(year, month + 1, 0, 12).getDate()
  return { year, month, offset, days }
}

export const personalTypes = new Set(['links', 'todo', 'notes'])
export const legacyTimerTypes = new Set(['pomodoro', 'countdown'])

export function readWidgetData(kind, data) {
  if (kind === 'links') return readShortcutData(data)
  if (kind === 'notes') return { text: typeof data?.text === 'string' ? data.text.slice(0, 4000) : '' }
  if (kind === 'todo') {
    const seen = new Set()
    return { tasks: (Array.isArray(data?.tasks) ? data.tasks : []).slice(0, 80).flatMap((task) => {
      const text = trim(task?.text, 160)
      if (!text || typeof task.id !== 'string' || seen.has(task.id)) return []
      seen.add(task.id)
      return [{ id: task.id, text, done: task.done === true }]
    }) }
  }
  return null
}
