import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { ChevronRight, Inbox } from 'lucide-react'
import { t } from '../src/i18n.js'
import { PageActions, usePages } from '../src/CommunityViews.jsx'

export function SupportTickets({ api, language, onUnreadCount }) {
  const [queue, setQueue] = useState('active')
  const [saving, setSaving] = useState(false)
  return <div className="community-review admin-support">
    <div className="theme-section-tabs community-review-filters" role="group" aria-label={t('adminSupport', language)}>
      {['active', 'resolved'].map((value) => <button key={value} type="button" disabled={saving}
        aria-pressed={queue === value} onClick={() => setQueue(value)}>{t('supportQueue_' + value, language)}</button>)}
    </div>
    <TicketQueue key={queue} {...{ api, language, queue, saving, setSaving, onUnreadCount }} />
  </div>
}

function TicketQueue({ api, language, queue, saving, setSaving, onUnreadCount }) {
  const load = useCallback(async (scope, before) => {
    const result = await api.list(scope, before)
    if (!before && Number.isInteger(result.unreadCount)) onUnreadCount(result.unreadCount)
    return result
  }, [api, onUnreadCount])
  const page = usePages(load, queue)
  const [selected, setSelected] = useState(null)
  const [updated, setUpdated] = useState({})
  const [notice, setNotice] = useState(false)
  const [opened, setOpened] = useState(() => new Set())

  const markOpened = useCallback((id, count) => {
    setOpened((current) => new Set(current).add(id))
    onUnreadCount(count)
  }, [onUnreadCount])

  function saved(ticket) {
    if ((ticket.status === 'resolved') !== (queue === 'resolved')) {
      page.removeWhere(({ id }) => id === ticket.id)
      setSelected(null)
    } else setUpdated((current) => ({ ...current, [ticket.id]: ticket.status }))
    setNotice(true)
  }

  // An unread ticket can reappear on a later page after moving to the read group.
  const tickets = Array.from(new Map(page.items.map((item) => [item.id, item])).values())
    .map((item) => ({ ...item, unread: item.unread && !opened.has(item.id) }))
    .sort((a, b) => Number(b.unread) - Number(a.unread) || b.id - a.id)

  return <>
    <section className="studio-panel community-review-list" aria-label={t('supportTicketList', language)}>
      {notice && <p className="community-review-notice" role="status">{t('supportSaved', language)}</p>}
      {tickets.map((item, index) => <Fragment key={item.id}>
        {tickets[index - 1]?.unread !== item.unread && <h2 className="support-inbox-group">
          {t(item.unread ? 'supportUnread' : 'supportRead', language)}
        </h2>}
        <button type="button" className="community-review-card support-ticket-card"
          data-unread={item.unread} aria-pressed={selected === item.id} disabled={saving}
          onClick={() => { setNotice(false); setSelected(item.id) }}>
          <span className="support-inbox-dot" aria-hidden="true" />
          <span className="support-inbox-summary">
            <strong>{item.subject}</strong>
            <small>{item.code} · {t('supportStatus_' + (updated[item.id] ?? item.status), language)}</small>
          </span>
          <ChevronRight size={16} aria-hidden="true" />
          {item.unread && <span className="sr-only">{t('supportUnread', language)}</span>}
        </button>
      </Fragment>)}
      {!page.items.length && !page.busy && !page.error && <p>{t('supportEmpty', language)}</p>}
      <PageActions {...{ page, language }} />
    </section>
    {selected === null ? <section className="studio-panel community-review-details support-inbox-empty">
      <Inbox size={34} aria-hidden="true" />
      <p>{t('supportSelectTicket', language)}</p>
    </section> : <TicketDetails key={selected} id={selected} {...{ api, language, saving, setSaving, saved, markOpened }} />}
  </>
}

function TicketDetails({ id, api, language, saving, setSaving, saved, markOpened }) {
  const [ticket, setTicket] = useState(null)
  const [note, setNote] = useState('')
  const [reply, setReply] = useState('')
  const [published, setPublished] = useState(false)
  const publication = useRef(null)
  const [error, setError] = useState(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    setSaving(true)
    api.open(id).then(({ ticket: value, unreadCount }) => {
      if (!active) return
      setTicket(value)
      setNote(value.internalNote)
      markOpened(id, unreadCount)
    }).catch((problem) => { if (active) setError(problem.code || 'supportUnavailable') })
      .finally(() => { if (active) setSaving(false) })
    return () => { active = false }
  }, [id, api, revision, markOpened, setSaving])

  async function save(status, nextNote) {
    if (!ticket || saving || error === 'supportChanged') return
    setSaving(true)
    setError(null)
    try {
      const value = await api.update(ticket, status, nextNote)
      setTicket(value)
      setNote((current) => current === nextNote ? value.internalNote : current)
      saved(value)
    } catch (problem) {
      setError(problem.code || 'supportUnavailable')
    } finally {
      setSaving(false)
    }
  }

  async function publish(event) {
    event.preventDefault()
    const message = reply.trim()
    if (!ticket?.hasTrackingLink || saving || error === 'supportChanged' || message.length < 3) return
    if (publication.current?.message !== message) publication.current = { message, id: crypto.randomUUID() }
    setSaving(true)
    setError(null)
    setPublished(false)
    try {
      const value = await api.reply(ticket, publication.current.id, message)
      setTicket(value)
      setReply('')
      publication.current = null
      setPublished(true)
    } catch (problem) {
      setError(problem.code || 'supportUnavailable')
    } finally {
      setSaving(false)
    }
  }

  const locale = language === 'vi' ? 'vi-VN' : 'en-US'
  const date = (value) => new Date(value).toLocaleString(locale)
  const actionsDisabled = saving || error === 'supportChanged'

  return <section className="studio-panel community-review-details support-ticket-details">
    {ticket && <>
      <header className="support-conversation-header">
        <h2>{ticket.subject}</h2>
        <div className="support-conversation-actions">
          <span className="support-status-chip" data-status={ticket.status}>{t('supportStatus_' + ticket.status, language)}</span>
          {ticket.status === 'open' && <button type="button" className="secondary-button" disabled={actionsDisabled}
            onClick={() => save('in_progress', ticket.internalNote)}>{t('supportStart', language)}</button>}
          {ticket.status === 'in_progress' && <button type="button" className="secondary-button" disabled={actionsDisabled}
            onClick={() => save('open', ticket.internalNote)}>{t('supportBackToOpen', language)}</button>}
          <button type="button" className="secondary-button" disabled={actionsDisabled}
            onClick={() => save(ticket.status === 'resolved' ? 'open' : 'resolved', ticket.internalNote)}>
            {t(ticket.status === 'resolved' ? 'supportReopen' : 'supportResolve', language)}
          </button>
        </div>
      </header>
      <dl>
        <dt>{t('supportTicketNumber', language)}</dt><dd>{ticket.code}</dd>
        <dt>{t('supportSender', language)}</dt><dd>{ticket.email}</dd>
        <dt>{t('supportReceived', language)}</dt><dd>{date(ticket.createdAt)}</dd>
      </dl>
      <ol className="support-conversation" aria-label={t('supportConversation', language)}>
        <li className="support-bubble">
          <div><strong>{t('supportCustomer', language)}</strong> <time dateTime={ticket.createdAt}>{date(ticket.createdAt)}</time></div>
          <p>{ticket.message}</p>
        </li>
        {ticket.replies?.map((item) => <li key={item.id}
          className={item.author === 'customer' ? 'support-bubble' : 'support-bubble support-bubble-reply'}>
          <div><strong>{t(item.author === 'customer' ? 'supportCustomer' : 'adminSupport', language)}</strong> <time dateTime={item.createdAt}>{date(item.createdAt)}</time></div>
          <p>{item.message}</p>
        </li>)}
      </ol>
      {ticket.hasTrackingLink ? <form className="support-ticket-form support-ticket-reply" onSubmit={publish}>
        <div className="support-ticket-field">
          <label htmlFor="support-ticket-reply">{t('supportReplyLabel', language)}</label>
          <p id="support-ticket-reply-hint">{t('supportReplyHint', language)}</p>
          <textarea id="support-ticket-reply" aria-describedby="support-ticket-reply-hint" value={reply}
            minLength={3} maxLength={3000} rows={3} required disabled={saving}
            onChange={(event) => { setReply(event.target.value); setPublished(false) }} />
        </div>
        <div className="phase-actions">
          <button className="primary-button" type="submit"
            disabled={saving || error === 'supportChanged' || reply.trim().length < 3}>{t('supportReplyPublish', language)}</button>
          {published && <p role="status">{t('supportReplyPublished', language)}</p>}
        </div>
      </form> : <p>{t('supportNoTracking', language)}</p>}
      <details className="support-internal">
        <summary>{t('supportInternalNote', language)}</summary>
        <form className="support-ticket-form" onSubmit={(event) => { event.preventDefault(); void save(ticket.status, note) }}>
          <textarea aria-label={t('supportInternalNote', language)} value={note} maxLength={1500} rows={3}
            disabled={saving} onChange={(event) => setNote(event.target.value)} />
          <div className="phase-actions">
            <button className="secondary-button" type="submit" disabled={actionsDisabled || note.trim() === ticket.internalNote}>
              {t(saving ? 'working' : 'supportSave', language)}
            </button>
          </div>
        </form>
      </details>
    </>}
    {!ticket && !error && <p role="status">{t('loading', language)}</p>}
    {error && <div className="community-review-error">
      <p className="error-message" role="alert">{t(error, language)}</p>
      {(!ticket || error === 'supportChanged') && <button type="button" className="secondary-button" onClick={() => {
        setTicket(null)
        setError(null)
        setRevision((value) => value + 1)
      }}>{t('communityRetry', language)}</button>}
    </div>}
  </section>
}
