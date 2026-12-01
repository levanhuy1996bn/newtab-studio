import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Maximize } from 'lucide-react'
import { bundledById, bundledUrl } from './background.js'
import { t } from './i18n.js'
import { SharedThemeScene } from './SharedThemeScene.jsx'
import { NewTabPreview } from './NewTabPreview.jsx'
import { ThemeScene } from './ThemeScene.jsx'
import { useMotionPreference } from './SceneEffects.jsx'
import { sampleShareTheme } from './themeShare.js'
import { themesById } from './themeCatalog.js'

const viewport = { width: 1120, height: 630 }

export function usePages(load, scope) {
  const [page, setPage] = useState({ items: [], next: null, busy: true })
  const [cursor, setCursor] = useState(null)
  const [retry, setRetry] = useState(0)
  const removed = useRef([])
  useEffect(() => {
    let active = true
    load(scope, cursor).then(({ items, next }) => {
      if (active) setPage((current) => ({
        items: (cursor ? [...current.items, ...items] : items).filter((item) => !removed.current.some((match) => match(item))),
        next, busy: false,
      }))
    }).catch((error) => {
      if (active) setPage((current) => ({ ...current, busy: false, error: error.code || 'communityUnavailable' }))
    })
    return () => { active = false }
  }, [load, scope, cursor, retry])
  return { ...page, removeWhere: (match) => {
    removed.current.push(match)
    setPage((current) => ({ ...current, items: current.items.filter((item) => !match(item)) }))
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

export function CommunityReviewPreview({ snapshot, language, disabled }) {
  const [open, setOpen] = useState(false)
  const motion = useMotionPreference(false)
  const theme = { ...themesById.get(snapshot.presetId), names: [snapshot.name, snapshot.name] }
  const { design } = useMemo(() => sampleShareTheme(snapshot, language), [snapshot, language])

  return <>
    <button className="community-review-thumbnail" type="button" aria-haspopup="dialog" disabled={disabled} onClick={() => setOpen(true)}>
      <ThemeScene theme={theme} background={snapshot.background} overrides={snapshot.overrides}
        className="community-review-thumbnail-scene" still inert />
      <span><Maximize size={15} aria-hidden="true" /> {t('viewAsNewTab', language)}</span>
    </button>
    {open && <NewTabPreview theme={theme} active={design} {...{ language, motion }}
      sample="share-local" onClose={() => setOpen(false)} />}
  </>
}
