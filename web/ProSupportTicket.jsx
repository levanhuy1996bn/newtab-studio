import { useEffect, useRef, useState } from 'react'
import { t } from '../src/i18n.js'
import { loadTrackedTicket, postCustomerReply, validTrackingToken } from './supportApi.js'
import './pro.css'

function Ticket({ token }) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sendNotice, setSendNotice] = useState(null)
  const pending = useRef(null)

  useEffect(() => {
    let active = true
    loadTrackedTicket(token).then((ticket) => {
      if (active) setResult({ ticket })
    }).catch(() => {
      if (active) setResult({ error: true })
    })
    return () => { active = false }
  }, [token, attempt])

  function refresh() {
    setResult(null)
    setSendNotice(null)
    setAttempt((value) => value + 1)
  }

  async function send(event) {
    event.preventDefault()
    const body = message.trim()
    if (sending || body.length < 3) return
    if (pending.current?.body !== body) pending.current = { body, id: crypto.randomUUID() }
    setSending(true)
    setSendNotice(null)
    try {
      const ticket = await postCustomerReply(token, pending.current.id, body)
      setResult({ ticket })
      setMessage('')
      pending.current = null
      setSendNotice({ text: 'Message sent.' })
    } catch (problem) {
      const error = {
        supportTicketClosed: 'Mango Support marked this ticket as resolved. Refresh for the latest status.',
        supportLimit: 'You’ve sent several messages recently. Please try again later.',
      }[problem.code] ?? 'We couldn’t confirm your message was sent. Please try again.'
      setSendNotice({ text: error, error: true })
    } finally {
      setSending(false)
    }
  }

  if (!result) return <p role="status">Loading your ticket…</p>
  if (result.error) return <>
    <p role="alert">We couldn’t load your ticket. Please try again.</p>
    <button className="pro-button" type="button" onClick={refresh}>Try again</button>
  </>
  if (!result.ticket) return <p role="alert">We couldn’t find this ticket. Open the private link you saved after submitting your request.</p>

  const { code, subject, message: originalMessage, status, replies } = result.ticket
  return <>
    <div className="pro-ticket-meta">
      <strong>{code}</strong>
      <span className="pro-ticket-status" data-status={status}>{t('supportStatus_' + status, 'en')}</span>
      <button className="pro-ticket-refresh" type="button" disabled={sending} onClick={refresh}>Refresh</button>
    </div>
    <section className="pro-ticket-request">
      <h2>{subject}</h2>
      <p>{originalMessage}</p>
    </section>
    <section className="pro-ticket-replies">
      <h2>Mango Support</h2>
      {replies.length ? replies.map((reply) => <article key={reply.id} data-author={reply.author}>
        <div className="pro-ticket-reply-meta"><strong>{reply.author === 'customer' ? 'You' : 'Mango Support'}</strong>
          <time dateTime={reply.createdAt}>{new Date(reply.createdAt).toLocaleString('en', {
          dateStyle: 'medium', timeStyle: 'short',
        })}</time></div>
        <p>{reply.message}</p>
      </article>) : <p>No replies yet. Reopen this link later to check for updates.</p>}
    </section>
    {status === 'resolved' ? <p className="pro-ticket-privacy">Mango Support marked this ticket as resolved.</p>
      : <form className="pro-contact-form pro-ticket-compose" onSubmit={send}>
        <fieldset disabled={sending}>
          <label htmlFor="pro-ticket-reply">Add a reply
            <textarea id="pro-ticket-reply" rows={3} minLength={3} maxLength={3000} required value={message}
              onChange={(event) => { setMessage(event.target.value); setSendNotice(null) }} />
          </label>
          <button type="submit" className="pro-button" disabled={message.trim().length < 3}>
            {sending ? 'Sending…' : 'Send reply'}
          </button>
        </fieldset>
        {sendNotice && <p role={sendNotice.error ? 'alert' : 'status'} className={sendNotice.error ? 'error-message' : undefined}>
          {sendNotice.text}
        </p>}
      </form>}
    <p className="pro-ticket-privacy">Keep this link private. Anyone with it can read and reply to this ticket while it’s open.</p>
  </>
}

export default function ProSupportTicket() {
  const [token, setToken] = useState(() => location.hash.slice(1))
  useEffect(() => {
    document.documentElement.lang = 'en'
    document.title = 'Support ticket · Mango PRO'
    const onHashChange = () => setToken(location.hash.slice(1))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return <div className="pro-page">
    <header className="pro-header">
      <div className="pro-header-inner pro-width">
        <a className="pro-brand" href="/pro"><img src="/icons/icon-128.png" alt="" /> Mango PRO</a>
        <nav className="pro-nav"><a href="/pro">Back to Mango PRO</a></nav>
      </div>
    </header>
    <main className="pro-ticket">
      <h1>Support ticket</h1>
      {validTrackingToken(token) ? <Ticket key={token} token={token} />
        : <p role="alert">Open the private tracking link you saved after sending your support request.</p>}
    </main>
  </div>
}
