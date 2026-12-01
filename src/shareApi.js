import { cloudLock, freshCloudSession, readCloudSession } from './cloudAuth.js'
import { readShareSnapshot, validShareToken } from './themeShare.js'

const config = typeof __QUOTE_FEED_CONFIG__ === 'undefined' ? null : __QUOTE_FEED_CONFIG__
export const previewOrigin = typeof __SHARE_PREVIEW_ORIGIN__ === 'undefined' ? null : __SHARE_PREVIEW_ORIGIN__
export const shareAvailable = Boolean(config && previewOrigin)

export class ShareError extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

async function shareRequest(action, body, accessToken) {
  if (!config) throw new ShareError('shareUnavailable')
  const response = await fetch(config.origin + '/rest/v1/rpc/mango_share_' + action, {
    method: 'POST', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(15000),
    headers: { apikey: config.key, 'Content-Type': 'application/json',
      ...(accessToken && { Authorization: 'Bearer ' + accessToken }) },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new ShareError(response.status === 429 ? 'shareLimit' : 'shareUnavailable')
  return response.json()
}

export async function loadSharedTheme(token) {
  if (!validShareToken(token)) throw new ShareError('shareBadLink')
  const shared = await shareRequest('read', { p_token: token })
  if (!shared) throw new ShareError('shareExpired')
  const snapshot = readShareSnapshot(shared.snapshot)
  const expiresAt = Date.parse(shared.expires_at)
  if (!snapshot || !Number.isFinite(expiresAt)) throw new ShareError('shareUnavailable')
  return { snapshot, expiresAt }
}

function withShareAccount(action, body) {
  return navigator.locks.request(cloudLock, async () => {
    const session = await readCloudSession()
    if (!session) throw new ShareError('shareSignIn')
    const { accessToken } = await freshCloudSession(session)
    return shareRequest(action, body, accessToken)
  })
}

export const listSharedLinks = (id) => withShareAccount('list', { p_source: id })
export const createSharedLink = (id, snapshot) => withShareAccount('create', { p_source: id, p_snapshot: snapshot })
export const revokeSharedLink = (token) => withShareAccount('revoke', { p_token: token })
