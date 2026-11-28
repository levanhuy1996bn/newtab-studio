import assert from 'node:assert/strict'
import test from 'node:test'
import { checkDailyQuotes, mergeDailyQuotes, quoteCacheKey, quoteRefreshInterval } from '../src/quoteFeed.js'
import { readQuoteFeedConfig } from '../src/quoteFeedConfig.js'

const config = { origin: 'https://example.supabase.co', key: 'sb_publishable_example' }
const cacheKey = quoteCacheKey(config)
const bundled = { id: '4b28aa25-61f1-5dd4-aa78-484ae54b2974', text_en: 'An edited quote', text_vi: 'Câu đã sửa' }
const newRow = { id: '258252bf-d561-4a3f-9158-6c998fefb9ba', text_en: 'New quote', text_vi: 'Câu mới' }

test('quote configuration uses only the Supabase project origin and publishable key', () => {
  assert.deepEqual(readQuoteFeedConfig({
    VITE_SUPABASE_URL: config.origin + '/',
    VITE_SUPABASE_PUBLISHABLE_KEY: config.key,
  }), config)
  assert.equal(readQuoteFeedConfig({}), null)
  assert.throws(() => readQuoteFeedConfig({ VITE_SUPABASE_URL: config.origin, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_example' }))
})

test('the Supabase seed replaces its bundled copy and a new bilingual quote appears once', async () => {
  const catalog = await mergeDailyQuotes([bundled, newRow])
  assert.equal(catalog.length, 35)
  assert.deepEqual(catalog.find(({ id }) => id === 'small-steps').texts, [bundled.text_en, bundled.text_vi])
  assert.deepEqual(catalog.find(({ id }) => id === newRow.id).texts, [newRow.text_en, newRow.text_vi])
  assert.equal((await mergeDailyQuotes([])).length, 34)
})

test('concurrent checks share one daily request, preserve the cache on failure, and accept unpublishing', async () => {
  const values = {}
  const storage = {
    get: async (key) => ({ [key]: structuredClone(values[key]) }),
    set: async (writes) => Object.assign(values, structuredClone(writes)),
  }
  let pending = Promise.resolve()
  const locks = { request: (_key, task) => { pending = pending.then(task); return pending } }
  let time = quoteRefreshInterval
  let requests = 0
  let response
  const refresh = () => checkDailyQuotes(config, {
    storage, locks, now: () => time,
    request: async (url, options) => {
      requests += 1
      assert.equal(url.searchParams.get('published'), 'eq.true')
      assert.equal(options.headers.apikey, config.key)
      return response
    },
  })

  response = Response.json([newRow], { headers: { 'content-range': '0-0/1' } })
  await Promise.all([refresh(), refresh(), refresh()])
  assert.equal(requests, 1)
  assert.equal(values[cacheKey].rows[0].id, newRow.id)
  time += quoteRefreshInterval - 1
  await refresh()
  assert.equal(requests, 1)
  time += 1
  response = new Response(null, { status: 503 })
  await Promise.all([refresh(), refresh()])
  assert.equal(requests, 2)
  assert.equal(values[cacheKey].rows[0].id, newRow.id)

  time += quoteRefreshInterval
  response = Response.json([], { headers: { 'content-range': '*/0' } })
  await refresh()
  assert.equal(requests, 3)
  assert.deepEqual(values[cacheKey].rows, [])
})
