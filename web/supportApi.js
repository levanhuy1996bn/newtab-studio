import { contactApiPath } from './contactConfig.js'

const config = typeof __QUOTE_FEED_CONFIG__ === 'undefined' ? null : __QUOTE_FEED_CONFIG__
function problem(code) {
  return Object.assign(new Error(code), { code })
}

async function request(action, body, token) {
  if (!config) throw problem('supportUnavailable')
  const response = await fetch(config.origin + '/rest/v1/rpc/mango_support_' + action, {
    method: 'POST', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(15000),
    headers: { apikey: config.key, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(body),
  }).catch(() => { throw problem('supportUnavailable') })
  if (!response.ok) {
    const code = {
      400: 'supportInvalid', 401: 'communitySignIn', 403: 'supportForbidden', 404: 'supportSetup',
      409: 'supportChanged', 422: 'supportTicketClosed', 429: 'supportLimit',
    }[response.status]
    throw problem(code ?? 'supportUnavailable')
  }
  return response.json().catch(() => { throw problem('supportUnavailable') })
}

export const validTrackingToken = (token) => /^[0-9a-f]{64}$/.test(token)
export const trackingPath = (token) => '/pro/support#' + token

export async function submitTicket({ id, token }, fields, captcha) {
  const response = await fetch(contactApiPath, {
    method: 'POST', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(20000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, token, ...fields, captcha }),
  }).catch(() => { throw problem('supportUnavailable') })
  const value = await response.json().catch(() => null)
  if (!response.ok) throw problem(value?.error ?? 'supportUnavailable')
  if (typeof value?.code !== 'string' || !/^MNG-[0-9A-F]{12}$/.test(value.code)) throw problem('supportUnavailable')
  return value.code
}

export async function loadTrackedTicket(token) {
  return request('track', { p_token: token })
}

export function postCustomerReply(token, publicationId, message) {
  return request('customer_reply', { p_token: token, p_publication_id: publicationId, p_message: message })
}

export function createSupportApi(withToken) {
  const run = (action, body = {}) => withToken((token) => request(action, body, token))
  return {
    canManage: () => run('can_manage'),
    unreadCount: () => run('unread_count'),
    async list(queue, before) {
      const page = await run('inbox', { p_queue: queue, p_before: before })
      if (!Array.isArray(page?.items)) throw problem('supportUnavailable')
      return page
    },
    async open(id) {
      const result = await run('open_ticket', { p_id: id })
      if (!result?.ticket) throw problem('supportMissing')
      return result
    },
    update: (ticket, status, note) => run('update', {
      p_id: ticket.id, p_updated_at: ticket.updatedAt, p_status: status, p_note: note.trim(),
    }),
    reply: (ticket, publicationId, message) => run('reply', {
      p_id: ticket.id, p_updated_at: ticket.updatedAt, p_publication_id: publicationId, p_message: message,
    }),
  }
}

