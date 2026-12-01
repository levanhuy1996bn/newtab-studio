import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { bundledById, bundledUrl } from './background.js'
import { t } from './i18n.js'
import { SharedThemeScene } from './SharedThemeScene.jsx'

const viewport = { width: 1120, height: 630 }

export function usePages(load, scope) {
  const [page, setPage] = useState({ items: [], next: null, busy: true })
  const [cursor, setCursor] = useState(null)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    load(scope, cursor).then(({ items, next }) => {
      if (active) setPage((current) => ({ items: cursor ? [...current.items, ...items] : items, next, busy: false }))
    }).catch((error) => {
      if (active) setPage((current) => ({ ...current, busy: false, error: error.code || 'communityUnavailable' }))
    })
    return () => { active = false }
  }, [load, scope, cursor, retry])
  return { ...page, remove: (id) => {
    setPage((current) => ({ ...current, items: current.items.filter((item) => item.id !== id) }))
  }, more: () => {
    setPage((current) => ({ ...current, busy: true }))
    setCursor(page.next)
  }, retry: () => {
    setPage((current) => ({ ...current, busy: true, error: null }))
    setRetry((value) => value + 1)
  } }
}

export function PageActions({ page, language }) {
  if (page.busy) return <p className="community-page-actions" role="status">{t('loading', language)}</p>
  if (page.error) return <div className="community-page-actions">
    <p className="error-message" role="alert">{t(page.error, language)}</p>
    <button className="secondary-button" type="button" onClick={page.retry}>{t('communityRetry', language)}</button>
  </div>
  return page.next && <div className="community-page-actions">
    <button className="secondary-button" type="button" onClick={page.more}>
      {t('communityMore', language)} <ChevronDown size={16} aria-hidden="true" />
    </button>
  </div>
}

export function Thumbnail({ pictureId }) {
  const picture = bundledById.get(pictureId)
  return picture && <img src={bundledUrl(picture, true)} alt="" loading="lazy" />
}

export function EmbeddedPreview({ snapshot, language }) {
  const frame = useRef(null)
  useLayoutEffect(() => {
    const element = frame.current
    const scale = () => element.style.setProperty('--community-scale', element.clientWidth / viewport.width)
    scale()
    const observer = new ResizeObserver(scale)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return <div className="community-embedded" ref={frame} aria-hidden="true">
    <SharedThemeScene {...{ snapshot, language }} previewViewport={viewport} />
  </div>
}
