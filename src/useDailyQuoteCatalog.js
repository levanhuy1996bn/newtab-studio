import { useEffect, useState } from 'react'
import { bundledQuotes } from './typography.js'
import { checkDailyQuotes, mergeDailyQuotes, quoteCacheKey, quoteRefreshInterval, readQuoteCache } from './quoteFeed.js'

const config = typeof __QUOTE_FEED_CONFIG__ === 'undefined' ? null : __QUOTE_FEED_CONFIG__

export function useDailyQuoteCatalog(live) {
  const [catalog, setCatalog] = useState(bundledQuotes)
  useEffect(() => {
    const storage = globalThis.chrome?.storage
    const locks = globalThis.navigator?.locks
    if (!live || !config || !storage?.local || !locks) return

    const key = quoteCacheKey(config)
    let active = true
    let revision = 0
    let timer
    let checking = false

    async function show(value) {
      const current = ++revision
      const entries = await mergeDailyQuotes(readQuoteCache(value).rows)
      if (active && current === revision) setCatalog(entries)
    }

    function onStorage(changes, area) {
      if (area === 'local' && Object.hasOwn(changes, key)) void show(changes[key].newValue).catch(() => {})
    }

    async function check() {
      window.clearTimeout(timer)
      if (!active || checking || document.hidden || !navigator.onLine) return
      checking = true
      try {
        const cache = await checkDailyQuotes(config, { storage: storage.local, locks })
        if (active && !document.hidden) {
          const delay = Math.max(1000, cache.attemptedAt + quoteRefreshInterval - Date.now())
          timer = window.setTimeout(check, Math.min(delay, quoteRefreshInterval))
        }
      } catch {
        // Leave the bundled or previously cached quotes in view if storage is unavailable.
      } finally {
        checking = false
      }
    }

    storage.onChanged.addListener(onStorage)
    void storage.local.get(key).then(({ [key]: value }) => {
      if (active && revision === 0) return show(value)
    }).catch(() => {})
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', check)
    void check()

    return () => {
      active = false
      window.clearTimeout(timer)
      storage.onChanged.removeListener(onStorage)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('online', check)
    }
  }, [live])
  return catalog
}
