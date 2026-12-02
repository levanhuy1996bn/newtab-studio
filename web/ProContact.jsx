import { useRef, useState } from 'react'
import { submitTicket, trackingPath } from './supportApi.js'
import { contactCaptchaToken } from './contactCaptcha.js'

const messages = {
  supportInvalid: 'Check your email, subject, and message, then try again.',
  supportLimit: 'Too many support requests. Please try again later.',
  supportCaptchaRejected: 'We couldn’t verify this submission. Please try again.',
  supportCaptchaUnavailable: 'Security verification is temporarily unavailable. Please try again.',
}

export function ProContact() {
  const [busy, setBusy] = useState(false)
  const [ticket, setTicket] = useState(null)
  const [error, setError] = useState(null)
  const [copyStatus, setCopyStatus] = useState(null)
  const attempt = useRef(null)

  async function send(event) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const fields = Object.fromEntries(['email', 'subject', 'message'].map((name) => [name, form.get(name).trim()]))
    const fingerprint = JSON.stringify(fields)
    if (attempt.current?.fingerprint !== fingerprint) {
      const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('')
      attempt.current = { fingerprint, id: crypto.randomUUID(), token }
    }
    setBusy(true)
    setError(null)
    try {
      const captcha = await contactCaptchaToken()
      const code = await submitTicket(attempt.current, fields, captcha)
      setTicket({ code, link: location.origin + trackingPath(attempt.current.token) })
    } catch (problem) {
      setError(messages[problem.code] ?? 'We couldn’t confirm that your request was received. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="pro-policy-content">
    {ticket ? <div className="pro-contact-received">
      <h2>Request received</h2>
      <p role="status">Your ticket number is <strong>{ticket.code}</strong>. Save your private link to check the status and continue the conversation.</p>
      <div className="pro-support-actions">
        <a className="pro-button" href={ticket.link} target="_blank" rel="noreferrer">View ticket</a>
        <button type="button" className="pro-button pro-button-secondary" onClick={async () => {
          try { await navigator.clipboard.writeText(ticket.link); setCopyStatus('copied') }
          catch { setCopyStatus('manual') }
        }}>Copy tracking link</button>
      </div>
      {copyStatus === 'copied' && <p role="status">Tracking link copied.</p>}
      {copyStatus === 'manual' && <label className="pro-contact-tracking-link">Select and copy your tracking link
        <input value={ticket.link} readOnly onFocus={(event) => event.currentTarget.select()} />
      </label>}
    </div> : <form className="pro-contact-form" onSubmit={send}>
      <fieldset disabled={busy}>
        <label>Email address
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label>Subject
          <input name="subject" minLength={3} maxLength={120} required />
        </label>
        <label>Message
          <textarea name="message" rows={5} minLength={10} maxLength={3000} required />
        </label>
        <p className="pro-contact-hint">Your details are stored in Supabase so authorized Mango support staff can handle your request.
          Leave out passwords and card details.</p>
        <button type="submit" className="pro-button">{busy ? 'Sending…' : 'Send request'}</button>
      </fieldset>
      {error && <p className="error-message" role="alert">{error}</p>}
    </form>}
    <p className="pro-contact-billing">For purchases made through FastSpring, you can also contact
      {' '}<a href="https://fastspring.com/consumer-support/" target="_blank" rel="noreferrer">FastSpring Buyer Support</a>.</p>
  </div>
}
