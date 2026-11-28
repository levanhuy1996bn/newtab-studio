import { bundledQuotes, maxTextLength } from './typography.js'

export const quoteRefreshInterval = 24 * 60 * 60 * 1000
export const quoteCacheKey = ({ origin }) => 'nts.dailyQuotes:' + origin

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
// The UUID namespace used by docs/supabase/import-quotes.sql.
const seedNamespace = '2bd448109a094606aa3d8ed94cebfc3b'
let seededIds

async function importedQuoteId(id) {
  const namespace = Uint8Array.from(seedNamespace.match(/../g), (byte) => parseInt(byte, 16))
  const name = new TextEncoder().encode(id)
  const input = new Uint8Array(namespace.length + name.length)
  input.set(namespace)
  input.set(name, namespace.length)
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-1', input))
  bytes[6] = (bytes[6] & 0x0f) | 0x50
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes.subarray(0, 16), (byte) => byte.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}

export async function mergeDailyQuotes(rows) {
  if (!rows.length) return bundledQuotes
  seededIds ??= Promise.all(bundledQuotes.map(async ({ id }) => [await importedQuoteId(id), id])).then((pairs) => new Map(pairs))
  const ids = await seededIds
  const catalog = new Map(bundledQuotes.map((entry) => [entry.id, entry]))
  for (const row of rows) {
    const id = ids.get(row.id) ?? row.id
    const en = row.source_en ?? row.source_vi
    const vi = row.source_vi ?? row.source_en
    const references = en && vi ? [en, vi] : undefined
    catalog.set(id, { id, texts: [row.text_en, row.text_vi], references })
  }
  return [...catalog.values()]
}

function validQuote(value) {
  return typeof value === 'string' && value.trim() !== '' && [...value].length <= maxTextLength
}

function normalizeRows(rows) {
  if (!Array.isArray(rows)) throw new Error('Invalid quote feed response')
  const unique = new Set()
  return rows.map(({ id, text_en, text_vi, source_en, source_vi }) => {
    if (!uuid.test(id) || unique.has(id) || !validQuote(text_en) || !validQuote(text_vi)) {
      throw new Error('Invalid quote feed row')
    }
    unique.add(id)
    return {
      id, text_en, text_vi,
      source_en: typeof source_en === 'string' ? source_en.trim().slice(0, maxTextLength) || null : null,
      source_vi: typeof source_vi === 'string' ? source_vi.trim().slice(0, maxTextLength) || null : null,
    }
  })
}

export function readQuoteCache(value) {
  return {
    attemptedAt: Number.isFinite(value?.attemptedAt) ? value.attemptedAt : 0,
    rows: Array.isArray(value?.rows) ? value.rows : [],
  }
}

export async function checkDailyQuotes(config, { storage, locks, request = fetch, now = Date.now }) {
  const key = quoteCacheKey(config)
  return locks.request(key, async () => {
    const { [key]: stored } = await storage.get(key)
    const cache = readQuoteCache(stored)
    const time = now()
    if (cache.attemptedAt && time - cache.attemptedAt < quoteRefreshInterval) return cache

    // Reserve this day's check before requesting, even if the request fails or the tab closes.
    const attempted = { ...cache, attemptedAt: time }
    await storage.set({ [key]: attempted })
    try {
      const url = new URL('/rest/v1/quotes', config.origin)
      url.search = new URLSearchParams({
        select: 'id,text_vi,text_en,source_vi,source_en',
        published: 'eq.true',
        order: 'created_at.asc,id.asc',
      })
      const response = await request(url, {
        headers: { apikey: config.key, Prefer: 'count=exact' },
        credentials: 'omit',
        signal: AbortSignal.timeout(12000),
      })
      if (!response.ok) return attempted
      const rows = normalizeRows(await response.json())
      const total = response.headers.get('content-range')?.split('/')[1]
      if (total && total !== '*' && Number(total) !== rows.length) return attempted
      if (JSON.stringify(rows) === JSON.stringify(cache.rows)) return attempted
      const refreshed = { ...attempted, rows }
      await storage.set({ [key]: refreshed })
      return refreshed
    } catch {
      return attempted
    }
  })
}
