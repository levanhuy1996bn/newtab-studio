import { lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Copy, ExternalLink, Languages } from 'lucide-react'
import { SharedThemeScene } from '../src/SharedThemeScene.jsx'
import { loadSharedTheme } from '../src/shareApi.js'
import { sharedThemeName, tokenFromShareLink } from '../src/themeShare.js'
import { t } from '../src/i18n.js'
import { proInfoPages } from './ProFooter.jsx'
import '../src/styles.css'

const extensionId = __SHARE_EXTENSION_ID__
const store = 'https://chromewebstore.google.com/detail/' + extensionId
const Admin = lazy(() => import('./Admin.jsx'))
const Pro = lazy(() => import('./Pro.jsx'))
const ProInfoPage = lazy(() => import('./ProInfoPage.jsx'))
const ProSupportTicket = lazy(() => import('./ProSupportTicket.jsx'))

function contactMango(type, token) {
  return new Promise((resolve) => {
    const runtime = globalThis.chrome?.runtime
    if (!runtime?.sendMessage) { resolve(false); return }
    const timeout = window.setTimeout(() => resolve(false), 1500)
    try {
      runtime.sendMessage(extensionId, { type, ...(token && { token }) }, (response) => {
        window.clearTimeout(timeout)
        resolve(!runtime.lastError && response?.ok === true)
      })
    } catch {
      window.clearTimeout(timeout)
      resolve(false)
    }
  })
}

function SharePreview() {
  const [language, setLanguage] = useState(navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en')
  const [url, setUrl] = useState(() => location.href)
  const token = tokenFromShareLink(url, location.origin)
  const malformed = !token && Boolean(new URL(url).hash)
  const [shared, setShared] = useState(null)
  const [error, setError] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [opening, setOpening] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    function followLink() {
      setShared(null)
      setError(null)
      setCopied(false)
      setUrl(location.href)
    }
    function probe() { void contactMango('mango-share-ping').then(setInstalled) }
    window.addEventListener('hashchange', followLink)
    window.addEventListener('focus', probe)
    probe()
    return () => {
      window.removeEventListener('hashchange', followLink)
      window.removeEventListener('focus', probe)
    }
  }, [])

  useEffect(() => {
    if (!token) return
    let active = true
    let expiry
    loadSharedTheme(token).then((value) => {
      if (!active) return
      setShared(value.snapshot)
      expiry = window.setTimeout(() => {
        setShared(null)
        setError('shareExpired')
      }, Math.max(0, value.expiresAt - Date.now()))
    }).catch((problem) => { if (active) setError(problem.code || 'shareUnavailable') })
    return () => { active = false; window.clearTimeout(expiry) }
  }, [token])

  const title = shared ? sharedThemeName(shared, language) : t('sharePreviewTitle', language)
  useEffect(() => {
    document.documentElement.lang = language
    document.title = title + ' · Mango New Tab Studio'
  }, [language, title])

  const toggleLanguage = <button type="button" className="secondary-button"
    aria-label={language === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English'}
    onClick={() => setLanguage(language === 'en' ? 'vi' : 'en')}>
    <Languages size={17} aria-hidden="true" /> {language === 'en' ? 'VI' : 'EN'}
  </button>
  if (!shared) return <main className="share-landing">
    <img src="/icons/icon-128.png" alt="" width="58" height="58" />
    <h1>{title}</h1>
    {malformed ? <p role="alert">{t('sharePreviewInvalid', language)}</p>
      : !token ? <p>{t('sharePreviewGuide', language)} <strong>{t('sharePreviewPath', language)}</strong></p>
        : <p role={error ? 'alert' : 'status'}>{t(error === 'shareExpired' ? 'sharePreviewExpired' : error || 'loading', language)}</p>}
    {toggleLanguage}
  </main>

  return <SharedThemeScene snapshot={shared} language={language} browserPreview tools={<div className="share-toolbar">
    <div><h1>{title}</h1><p>{t('shareSample', language)}</p></div>
    <div className="phase-actions">
      {installed ? <button type="button" disabled={opening} className="primary-button" onClick={async () => {
        setOpening(true)
        const opened = await contactMango('mango-share-open', token)
        setOpening(false)
        if (!opened) setInstalled(false)
      }}>{t('shareOpen', language)}</button> : <a href={store} target="_blank" rel="noreferrer" className="primary-button">
        <ExternalLink size={16} aria-hidden="true" />{t('shareInstall', language)}</a>}
      <button type="button" className="secondary-button" onClick={async () => {
        try { await navigator.clipboard.writeText(location.href); setCopied(true) }
        catch { setCopied(false) }
      }}><Copy size={15} aria-hidden="true" />{t('shareCopy', language)}</button>
      {toggleLanguage}
    </div>
    {!installed && <p className="share-guidance">{t('shareManual', language)}</p>}
    {copied && <p role="status">{t('shareCopied', language)}</p>}
  </div>} />
}

const adminRoute = location.pathname === '/admin' || location.pathname.startsWith('/admin/')
const proRoute = /^\/pro\/?$/.test(location.pathname)
const supportRoute = /^\/pro\/support\/?$/.test(location.pathname)
const proInfoPage = proInfoPages.find(({ path }) => path === location.pathname.replace(/\/$/, ''))
createRoot(document.getElementById('root')).render(<Suspense fallback={<main className="share-landing" role="status">
  {t('loading', !proRoute && !supportRoute && !proInfoPage && navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en')}
</main>}>
  {supportRoute ? <ProSupportTicket /> : proInfoPage ? <ProInfoPage page={proInfoPage} /> : proRoute ? <Pro /> : adminRoute ? <Admin /> : <SharePreview />}
</Suspense>)
