import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { ProPrivacyPolicy, ProRefundPolicy, ProTerms } from './ProPolicies.jsx'
import { ProContact } from './ProContact.jsx'
import { ProFooter } from './ProFooter.jsx'
import './pro.css'

const content = {
  '/pro/privacy': ProPrivacyPolicy,
  '/pro/terms': ProTerms,
  '/pro/refund': ProRefundPolicy,
  '/pro/contact': ProContact,
}

export default function ProInfoPage({ page }) {
  const Content = content[page.path]

  useEffect(() => {
    document.documentElement.lang = 'en'
    document.title = page.label + ' · Mango PRO'
  }, [page.label])

  return <div className="pro-page pro-info-page">
    <a className="skip-link" href="#pro-content">Skip to content</a>
    <header className="pro-header">
      <div className="pro-width pro-header-inner">
        <a className="pro-brand" href="/pro"><img src="/icons/icon-48.png" alt="" width="38" height="38" /> Mango PRO</a>
        <a className="pro-back-link" href="/pro"><ArrowLeft size={16} aria-hidden="true" /> Back to Mango PRO</a>
      </div>
    </header>
    <main className="pro-document" id="pro-content">
      <h1>{page.label}</h1>
      <Content />
    </main>
    <ProFooter currentPath={page.path} />
  </div>
}
