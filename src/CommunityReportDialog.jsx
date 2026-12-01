import { useEffect, useRef, useState } from 'react'
import { Flag, X } from 'lucide-react'
import { useCloudSync } from './cloudSync.js'
import { t } from './i18n.js'
import { ShareDialog } from './ShareDialogs.jsx'
import { communityDescriptionLimit, communityReportReasons, submitCommunityReport } from './communityApi.js'
import { readReportSession, signInForReport, signOutOfReport } from './communityReportAuth.js'

export function CommunityReportMenu({ language, disabled, onReport }) {
  return <details className="community-report-menu">
    <summary className="icon-button" aria-label={t('themeMoreActions', language)} title={t('themeMoreActions', language)}>
      <span aria-hidden="true">⋯</span>
    </summary>
    <div>
      <button type="button" disabled={disabled} onClick={(event) => {
        const menu = event.currentTarget.closest('details')
        menu.open = false
        menu.querySelector('summary').focus()
        onReport()
      }}><Flag size={16} aria-hidden="true" /> {t('communityReport', language)}</button>
    </div>
  </details>
}

export function CommunityReportDialog({ theme, language, onClose }) {
  const syncEmail = useCloudSync((state) => state.email)
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const reasonField = useRef(null)

  useEffect(() => {
    let active = true
    readReportSession().then((value) => { if (active) setSession(value) })
      .catch(() => { if (active) setError('communityUnavailable') })
      .finally(() => { if (active) setChecking(false) })
    return () => { active = false }
  }, [])

  async function run(work, fallback = 'communityUnavailable') {
    if (busy) return
    setBusy(true)
    setError(null)
    try { await work() }
    catch (problem) { setError(problem.code || fallback) }
    finally { setBusy(false) }
  }

  async function signIn() {
    await run(async () => {
      setSession(await signInForReport())
      requestAnimationFrame(() => reasonField.current?.focus())
    }, 'cloudLoginError')
  }

  function submit(event) {
    event.preventDefault()
    if (!communityReportReasons.includes(reason)) return
    void run(async () => {
      setResult(await submitCommunityReport(theme.id, reason, details))
    })
  }

  return <ShareDialog busy={busy} onClose={onClose} className="community-form-dialog community-report-dialog">{(heading) =>
    <div className="community-form">
      <header>
        <div><h2 id={heading}>{t('communityReport', language)}</h2><p>{theme.name}</p></div>
        <button type="button" className="icon-button" aria-label={t('close', language)} disabled={busy} onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      {result ? <p role="status" className="community-review-notice">
        {t(result === 'duplicate' ? 'communityReportDuplicate' : 'communityReportSent', language)}
      </p> : checking && !syncEmail ? <p role="status">{t('loading', language)}</p>
        : syncEmail || session ? <form onSubmit={submit}>
          <label className="text-field">{t('communityReportReason', language)}
            <select ref={reasonField} value={reason} disabled={busy} required onChange={(event) => setReason(event.target.value)}>
              <option value="">{t('communityReportChoose', language)}</option>
              {communityReportReasons.map((item) => <option key={item} value={item}>{t('communityReport_' + item, language)}</option>)}
            </select>
          </label>
          <label className="text-field">{t('communityReportDetails', language)}
            <textarea rows={3} maxLength={communityDescriptionLimit} value={details} disabled={busy}
              onChange={(event) => setDetails(event.target.value)} />
          </label>
          <p className="community-quota-note">{t('communityReportHint', language)}</p>
          <footer className="phase-actions">
            {!syncEmail && session && <button type="button" className="secondary-button community-report-signout" disabled={busy}
              onClick={() => run(async () => { await signOutOfReport(); setSession(null) })}>{t('cloudSignOut', language)}</button>}
            <button type="button" className="secondary-button" disabled={busy} onClick={onClose}>{t('cancel', language)}</button>
            <button type="submit" className="primary-button" disabled={busy || !reason}>
              {t(busy ? 'working' : 'communityReportSend', language)}
            </button>
          </footer>
        </form> : <div className="community-report-signin">
          <p>{t('communityReportSignIn', language)}</p>
          <p className="community-quota-note">{t('communityReportAuthHint', language)}</p>
          <button type="button" className="primary-button" disabled={busy} onClick={signIn}>
            {t(busy ? 'working' : 'cloudGoogle', language)}
          </button>
        </div>}
      {error && <p className="error-message" role="alert">{t(error, language)}</p>}
    </div>
  }</ShareDialog>
}
