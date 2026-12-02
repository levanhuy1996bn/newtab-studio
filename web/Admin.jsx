import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, CheckCircle2, Clock4, Flag, Globe2, Inbox, LayoutDashboard, ListChecks, LogOut, ShieldCheck, XCircle } from 'lucide-react'
import { CommunityReviewQueue } from '../src/CommunityReviewQueue.jsx'
import { CommunityReports } from './CommunityReports.jsx'
import { SupportTickets } from './SupportTickets.jsx'
import { createSupportApi } from './supportApi.js'
import { communityAvailable, communityStatusKey, createCommunityReviewApi, reviewStatuses } from '../src/communityApi.js'
import { t } from '../src/i18n.js'
import { adminCallbackPath, finishAdminSignIn, readAdminSession, signOutAdmin, startAdminSignIn, withAdminToken } from './adminAuth.js'
import './admin.css'

const reviewPath = '/admin/community'
const supportPath = '/admin/support'
const navigation = [
  { href: '/admin', key: 'adminDashboard', icon: LayoutDashboard },
  { href: reviewPath, key: 'communityReview', icon: ListChecks },
  { href: '/admin/reports', key: 'communityReportAdmin', icon: Flag },
  { href: supportPath, key: 'adminSupport', icon: Inbox },
]
const queueIcons = { pending: Clock4, approved: CheckCircle2, rejected: XCircle }
const languageKey = 'mango.admin.language'

function initialLanguage() {
  try {
    const saved = sessionStorage.getItem(languageKey)
    if (['vi', 'en'].includes(saved)) return saved
  } catch { /* Browser storage is optional for the language preference. */ }
  return navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en'
}

function Dashboard({ language }) {
  return <div className="admin-dashboard-sections"><section className="admin-dashboard-card">
    <header>
      <ListChecks size={23} aria-hidden="true" />
      <div>
        <h2>{t('communityReview', language)}</h2>
        <p>{t('adminDashboardReviewHint', language)}</p>
      </div>
    </header>
    <div className="admin-shortcuts">
      {reviewStatuses.map((status) => {
        const Icon = queueIcons[status]
        return <a key={status} href={reviewPath + '?status=' + status} data-status={status}>
          <Icon size={19} aria-hidden="true" /> {t(communityStatusKey[status], language)}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      })}
    </div>
  </section>
  <section className="admin-dashboard-card">
    <header><Flag size={23} aria-hidden="true" /><div>
      <h2>{t('communityReportAdmin', language)}</h2>
      <p>{t('communityReportAdminHint', language)}</p>
    </div></header>
    <a href="/admin/reports" className="secondary-button">
      {t('communityReportsPending', language)} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  </section>
  <section className="admin-dashboard-card">
    <header><Inbox size={23} aria-hidden="true" /><div>
      <h2>{t('adminSupport', language)}</h2>
      <p>{t('supportDashboardHint', language)}</p>
    </div></header>
    <a href={supportPath} className="secondary-button">
      {t('supportTicketList', language)} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  </section></div>
}

function AdminShell({ language, setLanguage, page, account, onSignOut, children, sidebar, unreadCount }) {
  const title = t(page.key, language)
  return <div className="admin-site">
    <header className="admin-header">
      <a className="admin-brand" href="/admin">
        <img src="/icons/icon-128.png" alt="" width="38" height="38" />
        <span>Mango New Tab <strong>Studio</strong><small>{t('communityAdmin', language)}</small></span>
      </a>
      <div className="admin-account">
        {account && <span className="admin-email">{account}</span>}
        <button type="button" className="secondary-button" aria-label={t('changeLanguage', language)}
          onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')}>
          <Globe2 size={16} aria-hidden="true" /> {language.toUpperCase()}
        </button>
        {account && <button type="button" className="secondary-button" onClick={onSignOut}>
          <LogOut size={16} aria-hidden="true" /> {t('cloudSignOut', language)}
        </button>}
      </div>
    </header>
    <div className={'admin-layout' + (sidebar ? '' : ' admin-layout-standalone')}>
      {sidebar && <aside className="admin-sidebar">
        <nav aria-label={t('navigation', language)}>
          {navigation.map(({ href, key, icon: Icon }) => <a key={href} href={href}
            aria-current={href === page.href ? 'page' : undefined}>
            <Icon size={18} aria-hidden="true" /> {t(key, language)}
            {href === supportPath && unreadCount > 0 && <>
              <span className="admin-support-badge" aria-hidden="true">{unreadCount}</span>
              <span className="sr-only">{t('supportUnreadCount', language).replace('{count}', unreadCount)}</span>
            </>}
          </a>)}
        </nav>
      </aside>}
      <main id="main" className="admin-main">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  </div>
}

export default function Admin() {
  const [language, setLanguage] = useState(initialLanguage)
  const [session, setSession] = useState(null)
  const [stage, setStage] = useState('checking')
  const [error, setError] = useState(null)
  const [signingIn, setSigningIn] = useState(false)
  const [check, setCheck] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)
  const callback = useMemo(() => location.pathname === adminCallbackPath, [])
  const [api, supportApi] = useMemo(() => {
    async function authorizeRequest(work) {
      try { return await withAdminToken(work) }
      catch (problem) {
        if (problem.code === 'adminSignInRequired') {
          setSession(null)
          setStage('login')
          setError('adminSignInRequired')
        }
        if (['communityForbidden', 'supportForbidden'].includes(problem.code)) {
          setStage('forbidden')
          setError(null)
        }
        throw problem
      }
    }
    return [createCommunityReviewApi(authorizeRequest), createSupportApi(authorizeRequest)]
  }, [])

  useEffect(() => {
    let active = true
    async function authorize() {
      setStage('checking')
      setError(null)
      if (!communityAvailable) { setStage('configuration'); return }
      let account
      try {
        account = callback && location.pathname === adminCallbackPath ? await finishAdminSignIn() : readAdminSession()
      } catch {
        if (active) { setError('cloudLoginError'); setStage('login') }
        return
      }
      if (!active) return
      setSession(account)
      if (!account) { setStage('login'); return }
      const support = location.pathname.replace(/\/$/, '') === supportPath
      try {
        const allowed = await (support ? supportApi.canManage() : api.canReview())
        if (active) setStage(allowed === true ? 'allowed' : 'forbidden')
      } catch (problem) {
        if (active && !['adminSignInRequired', 'communityForbidden', 'supportForbidden'].includes(problem.code)) {
          setError(problem.code || (support ? 'supportUnavailable' : 'communityUnavailable'))
          setStage('error')
        }
      }
    }
    void authorize()
    return () => { active = false }
  }, [api, supportApi, callback, check])

  const page = navigation.find(({ href }) => href === location.pathname.replace(/\/$/, '')) ?? navigation[0]
  const validStatus = new URLSearchParams(location.search).get('status')
  const initialStatus = reviewStatuses.includes(validStatus) ? validStatus : 'pending'

  useEffect(() => {
    if (stage !== 'allowed' || page.href === supportPath) return
    let active = true
    supportApi.unreadCount().then((count) => {
      if (active) setUnreadCount(count ?? 0)
    }).catch(() => { /* The badge is supplementary outside the Support inbox. */ })
    return () => { active = false }
  }, [page.href, stage, supportApi])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t(page.key, language) + ' · Mango New Tab Studio'
    try { sessionStorage.setItem(languageKey, language) } catch { /* Keep the selected locale for this view. */ }
  }, [language, page])

  async function signIn() {
    setSigningIn(true)
    setError(null)
    try {
      await startAdminSignIn(page.href === reviewPath ? reviewPath + '?status=' + initialStatus : page.href)
    } catch {
      setError('cloudLoginError')
      setSigningIn(false)
    }
  }

  function signOut() {
    signOutAdmin()
    setSession(null)
    setError(null)
    setUnreadCount(0)
    setStage('login')
  }

  return <AdminShell {...{ language, setLanguage, page }} account={session?.email}
    onSignOut={signOut} sidebar={stage === 'allowed'} unreadCount={unreadCount}>
    {stage === 'allowed' ? page.href === reviewPath ? <CommunityReviewQueue {...{ language, api, initialStatus }} />
      : page.href === '/admin/reports' ? <CommunityReports api={api.reports} language={language} />
        : page.href === supportPath ? <SupportTickets api={supportApi} language={language} onUnreadCount={setUnreadCount} />
        : <Dashboard language={language} /> : <section className="admin-gate">
        <ShieldCheck size={26} aria-hidden="true" />
        {stage === 'checking' && <p role="status">{t('adminCheckingAccess', language)}</p>}
        {stage === 'configuration' && <p role="alert">{t('adminSetup', language)}</p>}
        {stage === 'forbidden' && <p role="alert">{t(page.href === supportPath ? 'supportForbidden' : 'communityForbidden', language)}</p>}
        {stage === 'login' && <>
          <p>{t('adminLoginHint', language)}</p>
          <button type="button" className="primary-button" disabled={signingIn} onClick={signIn}>
            {t(signingIn ? 'working' : 'cloudGoogle', language)}
          </button>
        </>}
        {error && <p className="error-message" role="alert">{t(error, language)}</p>}
        {stage === 'error' && <button type="button" className="secondary-button" onClick={() => setCheck((value) => value + 1)}>
          {t('communityRetry', language)}
        </button>}
      </section>}
  </AdminShell>
}
