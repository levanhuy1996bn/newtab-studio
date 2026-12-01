import { useEffect, useRef, useState } from 'react'
import { Check, Eye, X } from 'lucide-react'
import { t } from './i18n.js'
import { useCloudSync } from './cloudSync.js'
import { saveSharedThemeCopy, readThemeDesign } from './studioRepository.js'
import { cleanName } from './studioData.js'
import { bundledById, pictureIds } from './background.js'
import { createShareSnapshot, sampleShareTheme } from './themeShare.js'
import { localized, themesById } from './themeCatalog.js'
import { ShareDialog } from './ShareDialogs.jsx'
import { SharedThemeScene } from './SharedThemeScene.jsx'
import { communityDescriptionLimit, listCommunityThemes, loadCommunityTheme, submitCommunityTheme } from './communityApi.js'
import { EmbeddedPreview, PageActions, Thumbnail, usePages } from './CommunityViews.jsx'
import { CommunityReportDialog, CommunityReportMenu } from './CommunityReportDialog.jsx'

export function CommunityGallery({ query, language, onApply }) {
  const [search, setSearch] = useState(query.trim())
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 300)
    return () => clearTimeout(timer)
  }, [query])
  return <CommunityResults key={search} query={search} {...{ language, onApply }} />
}

function CommunityResults({ query, language, onApply }) {
  const page = usePages(listCommunityThemes, query)
  const [candidate, setCandidate] = useState(null)
  const [reportedTheme, setReportedTheme] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const copy = useRef(null)
  const action = useRef(false)

  async function run(work) {
    if (action.current) return
    action.current = true
    setBusy(true)
    setError(null)
    try { await work() } catch (problem) { setError(problem.code || 'communityUnavailable') }
    finally { action.current = false; setBusy(false) }
  }

  function apply(id) {
    return run(async () => {
      const { snapshot } = await loadCommunityTheme(id)
      if (copy.current?.id !== id) {
        const { design, widgets } = sampleShareTheme(snapshot, language)
        copy.current = { id, saved: await saveSharedThemeCopy(design, widgets) }
      }
      if (!await onApply(copy.current.saved)) setError('shareApplyError')
      else copy.current = null
    })
  }

  return <section aria-label={t('library_community', language)}>
    {!candidate && error && <p className="error-message" role="alert">{t(error, language)}</p>}
    {page.items.length > 0 ? <div className="theme-grid grid gap-5">
      {page.items.map((item) => {
        const preview = () => run(async () => setCandidate(await loadCommunityTheme(item.id)))
        return <article className="theme-card community-card" key={item.id}>
          <button className="community-thumbnail" disabled={busy} type="button"
            aria-label={t('preview', language) + ' · ' + item.name} onClick={preview}><Thumbnail pictureId={item.pictureId} /></button>
          <div className="community-card-body">
            <div className="community-card-heading">
              <h2>{item.name}</h2>
              <CommunityReportMenu {...{ language }} disabled={busy} onReport={() => setReportedTheme(item)} />
            </div>
            <div className="phase-actions">
              <button className="secondary-button" type="button" disabled={busy} onClick={preview}><Eye size={16} aria-hidden="true" /> {t('preview', language)}</button>
              <button className="primary-button" type="button" disabled={busy} onClick={() => apply(item.id)}><Check size={16} aria-hidden="true" /> {t('editThemeApply', language)}</button>
            </div>
          </div>
        </article>
      })}
    </div> : !page.busy && !page.error && <p className="empty-state">{t(query ? 'empty' : 'communityEmpty', language)}</p>}
    <PageActions {...{ page, language }} />
    {busy && !candidate && <p className="community-page-actions" role="status">{t('working', language)}</p>}
    {reportedTheme && <CommunityReportDialog theme={reportedTheme} {...{ language }} onClose={() => setReportedTheme(null)} />}
    {candidate && <ShareDialog wide busy={busy} onClose={() => { setCandidate(null); setError(null) }}>{(heading) =>
      <SharedThemeScene snapshot={candidate.snapshot} language={language} tools={<div className="share-toolbar">
        <div><h2 id={heading}>{candidate.snapshot.name}</h2>
          {candidate.description && <p>{candidate.description}</p>}
          <p>{t('shareSample', language)}</p>
        </div>
        <div className="phase-actions">
          <button className="primary-button" disabled={busy} type="button" onClick={() => apply(candidate.id)}>
            <Check size={16} aria-hidden="true" /> {t('editThemeApply', language)}
          </button>
          <button className="secondary-button share-close" disabled={busy} aria-label={t('close', language)} type="button"
            onClick={() => { setCandidate(null); setError(null) }}><X size={17} aria-hidden="true" /></button>
        </div>
        {busy && <p role="status">{t('working', language)}</p>}
        {error && <p className="error-message" role="alert">{t(error, language)}</p>}
      </div>} />
    }</ShareDialog>}
  </section>
}

export function CommunitySubmission({ theme, overrides, language, onClose, openSettings, onSubmitted }) {
  const email = useCloudSync((state) => state.email)
  const [name, setName] = useState(localized(theme.names, language))
  const [description, setDescription] = useState('')
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!email) return
    let active = true
    readThemeDesign(theme.id).then((design) => {
      if (!active) return
      const shared = createShareSnapshot(theme, design, localized(theme.names, language), overrides)
      const background = shared?.background?.type && shared.background.type !== 'preset'
        ? shared.background : themesById.get(shared?.presetId)?.wallpaper
      if (!shared || !pictureIds(background).some((id) => bundledById.has(id))) setError('communityBuiltIn')
      else setSnapshot(shared)
    }).catch(() => { if (active) setError('communityUnavailable') })
    return () => { active = false }
  }, [theme, overrides, language, email])

  async function submit(event) {
    event.preventDefault()
    if (busy || !snapshot || !cleanName(name)) return
    setBusy(true)
    setError(null)
    try { onSubmitted(await submitCommunityTheme(theme.id, { ...snapshot, name: cleanName(name) }, description)) }
    catch (problem) { setError(problem.code || 'communityUnavailable') }
    finally { setBusy(false) }
  }

  return <ShareDialog busy={busy} onClose={onClose} className="community-form-dialog">{(heading) =>
    <div className="community-form">
      <header><h2 id={heading}>{t('communitySubmitTitle', language)}</h2>
        <button type="button" className="icon-button" aria-label={t('close', language)} disabled={busy} onClick={onClose}><X size={20} aria-hidden="true" /></button>
      </header>
      {!email ? <div className="phase-actions"><p>{t('communitySignIn', language)}</p>
        <button className="secondary-button" type="button" onClick={openSettings}>{t('cloudSync', language)}</button>
      </div> : snapshot ? <form onSubmit={submit}>
        <div className="community-form-columns">
          <div><EmbeddedPreview snapshot={snapshot} language={language} /><p>{t('shareSample', language)}</p></div>
          <div className="community-fields">
            <label className="text-field">{t('communityName', language)}
              <input required maxLength={60} value={name} disabled={busy} onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="text-field">{t('communityDescription', language)}
              <textarea rows={4} maxLength={communityDescriptionLimit} value={description} disabled={busy}
                onChange={(event) => setDescription(event.target.value)} />
            </label>
            <p>{t('communitySubmitHint', language)}</p>
            <p className="community-quota-note">{t('communityLimitHint', language)}</p>
          </div>
        </div>
        <footer className="phase-actions">
          <button type="button" className="secondary-button" disabled={busy} onClick={onClose}>{t('cancel', language)}</button>
          <button type="submit" className="primary-button" disabled={busy || !name.trim()}>
            {t(busy ? 'working' : 'communitySubmitAction', language)}
          </button>
        </footer>
      </form> : !error && <p role="status">{t('loading', language)}</p>}
      {error && <p className="error-message" role="alert">{t(error, language)}</p>}
    </div>
  }</ShareDialog>
}
