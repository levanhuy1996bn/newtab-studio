import { useEffect, useId, useRef, useState } from 'react'
import { Copy, ExternalLink, X } from 'lucide-react'
import { t } from './i18n.js'
import { useCloudSync } from './cloudSync.js'
import { createSharedLink, listSharedLinks, loadSharedTheme, previewOrigin, revokeSharedLink } from './shareApi.js'
import { SharedThemeScene } from './SharedThemeScene.jsx'
import { readThemeDesign, saveSharedThemeCopy } from './studioRepository.js'
import { createShareSnapshot, sampleShareTheme, sharedThemeUrl, tokenFromShareLink } from './themeShare.js'
import { localized } from './themeCatalog.js'

export function ShareDialog({ wide, busy, onClose, className = '', children }) {
  const ref = useRef(null)
  const heading = useId()
  useEffect(() => {
    const dialog = ref.current
    const previousFocus = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])
  return <dialog ref={ref} aria-labelledby={heading} className={`shared-dialog ${wide ? 'shared-dialog-wide' : ''} ${className}`}
    onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}>
    {children(heading)}
  </dialog>
}

export function ShareThemeDialog({ theme, design, supported, overrides, language, onClose, openSettings }) {
  const email = useCloudSync((state) => state.email)
  const [editedName, setEditedName] = useState(null)
  const name = editedName ?? localized(theme.names, language)
  const [links, setLinks] = useState([])
  const [loadingLinks, setLoadingLinks] = useState(Boolean(email))
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    setLinks([])
    if (!email) { setLoadingLinks(false); return }
    let active = true
    setLoadingLinks(true)
    listSharedLinks(theme.id).then((items) => {
      if (active) setLinks(items)
    }).catch((problem) => { if (active) setError(problem.code || 'shareUnavailable') })
      .finally(() => { if (active) setLoadingLinks(false) })
    return () => { active = false }
  }, [theme.id, email])

  async function run(work) {
    setError(null)
    setNotice(null)
    setBusy(true)
    try { await work() } catch (problem) { setError(problem.code || 'shareUnavailable') }
    finally { setBusy(false) }
  }

  function create(event) {
    event.preventDefault()
    void run(async () => {
      const currentDesign = design ?? await readThemeDesign(theme.id)
      const snapshot = createShareSnapshot(theme, currentDesign, name, overrides, { usePresetName: editedName === null })
      if (!snapshot) { setError('shareLocalImages'); return }
      const link = await createSharedLink(theme.id, snapshot)
      setLinks((current) => [link, ...current])
    })
  }
  return <ShareDialog busy={busy} onClose={onClose}>{(heading) => <div className="share-panel">
    <header><h2 id={heading}>{t('shareTheme', language)}</h2>
      <button type="button" className="secondary-button share-close" disabled={busy} onClick={onClose} aria-label={t('close', language)}><X size={17} aria-hidden="true" /></button>
    </header>
    <p>{t('shareHint', language)}</p>
    {!supported && <p role="status">{t('shareLocalImages', language)}</p>}
    {!email && <div className="phase-actions">
      <p>{t('shareSignIn', language)}</p>
      <button type="button" className="primary-button" onClick={openSettings}>{t('cloudSync', language)}</button>
    </div>}
    {email && supported && <form onSubmit={create}>
      <label className="text-field">{t('shareName', language)}
        <input required maxLength={60} value={name} onChange={(event) => setEditedName(event.target.value)} />
      </label>
      <button type="submit" className="primary-button" disabled={busy || loadingLinks || !name.trim()}>{t('shareCreate', language)}</button>
    </form>}
    {email && links.length > 0 && <ul className="share-links">{links.map(({ token, expires_at: expiresAt }) => {
      const href = sharedThemeUrl(previewOrigin, token)
      return <li key={token}>
        <label className="text-field">{t('shareLinkLabel', language)}<input value={href} readOnly onFocus={(event) => event.target.select()} /></label>
        <p>{t('shareValidUntil', language)} <time dateTime={expiresAt}>{new Date(expiresAt).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}</time></p>
        <div className="phase-actions">
          <button type="button" className="secondary-button" disabled={busy} onClick={() => run(async () => {
            await navigator.clipboard.writeText(href)
            setNotice('shareCopied')
          })}><Copy size={15} /> {t('shareCopy', language)}</button>
          <a className="secondary-button" href={href} target="_blank" rel="noreferrer"><ExternalLink size={15} /> {t('preview', language)}</a>
          <button type="button" className="secondary-button" disabled={busy} onClick={() => run(async () => {
            await revokeSharedLink(token)
            setLinks((current) => current.filter((link) => link.token !== token))
            setNotice('shareRevoked')
          })}>{t('shareRevoke', language)}</button>
        </div>
      </li>
    })}</ul>}
    {(busy || loadingLinks) && <p role="status">{t('working', language)}</p>}
    {error && <p role="alert" className="error-message">{t(error, language)}</p>}
    {notice && <p role="status">{t(notice, language)}</p>}
  </div>}</ShareDialog>
}

export function ImportShareDialog({ initialToken, language, onClose, onSaved, onApply }) {
  const [link, setLink] = useState(() => initialToken ? sharedThemeUrl(previewOrigin, initialToken) : '')
  const [candidate, setCandidate] = useState(null)
  const [saved, setSaved] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(Boolean(initialToken))
  useEffect(() => {
    if (!initialToken) return
    let active = true
    loadSharedTheme(initialToken).then(({ snapshot }) => {
      if (active) setCandidate({ token: initialToken, snapshot })
    }).catch((problem) => { if (active) setError(problem.code || 'shareUnavailable') })
      .finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [initialToken])

  async function run(work) {
    setError(null)
    setBusy(true)
    try { await work() } catch (problem) { setError(problem.code || 'shareUnavailable') }
    finally { setBusy(false) }
  }

  function preview(event) {
    event.preventDefault()
    const token = tokenFromShareLink(link, previewOrigin)
    if (!token) { setError('shareBadLink'); return }
    void run(async () => {
      const { snapshot } = await loadSharedTheme(token)
      setCandidate({ token, snapshot })
    })
  }

  async function install(apply) {
    await run(async () => {
      let copy = saved
      if (!copy) {
        const { snapshot } = await loadSharedTheme(candidate.token)
        const { design, widgets } = sampleShareTheme(snapshot, language)
        copy = await saveSharedThemeCopy(design, widgets)
        setSaved(copy)
      }
      if (!apply) onSaved()
      else if (!await onApply(copy)) setError('shareApplyError')
    })
  }

  const closeButton = <button type="button" disabled={busy} className="secondary-button share-close" onClick={onClose}
    aria-label={t('close', language)}><X size={17} aria-hidden="true" /></button>
  return <ShareDialog wide={Boolean(candidate)} busy={busy} onClose={onClose}>{(heading) => candidate
    ? <SharedThemeScene snapshot={candidate.snapshot} language={language} tools={<div className="share-toolbar">
      <div><h2 id={heading}>{candidate.snapshot.name}</h2><p>{t('shareSample', language)}</p></div>
      <div className="phase-actions">
        <button type="button" className="secondary-button" disabled={busy} onClick={() => install(false)}>{t('shareSave', language)}</button>
        <button type="button" className="primary-button" disabled={busy} onClick={() => install(true)}>{t('shareApply', language)}</button>
        {closeButton}
      </div>
      {busy && <p role="status">{t('working', language)}</p>}
      {error && <p className="error-message" role="alert">{t(error, language)}</p>}
    </div>} />
    : <div className="share-panel">
      <header><h2 id={heading}>{t('shareImport', language)}</h2>{closeButton}</header>
      <form onSubmit={preview}>
        <label className="text-field">{t('shareLinkLabel', language)}
          <input type="url" required autoComplete="off" spellCheck={false}
            placeholder={t('shareLinkPlaceholder', language)} value={link} onChange={(event) => setLink(event.target.value)} />
        </label>
        <button className="primary-button" disabled={busy}>{t('preview', language)}</button>
      </form>
      {busy && <p role="status">{t('working', language)}</p>}
      {error && <p className="error-message" role="alert">{t(error, language)}</p>}
    </div>}
  </ShareDialog>
}
