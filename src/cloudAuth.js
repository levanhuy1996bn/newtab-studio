const config = typeof __QUOTE_FEED_CONFIG__ === 'undefined' ? null : __QUOTE_FEED_CONFIG__
export const cloudSessionKey = config && 'nts.cloudSession:' + config.origin
export const cloudLock = 'newtab-studio-cloud'

export function cloudAvailable() {
  return Boolean(config && globalThis.chrome?.identity && chrome.storage?.local && globalThis.navigator?.locks)
}

export class CloudError extends Error {
  constructor(code, status) {
    super(code)
    this.code = code
    this.status = status
  }
}

async function post(path, body, token) {
  const response = await fetch(new URL(path, config.origin), {
    method: 'POST',
    headers: { apikey: config.key, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    credentials: 'omit',
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new CloudError(path.startsWith('/rest/') && response.status === 404 ? 'cloudSetup' : 'cloudUnavailable', response.status)
  return response.status === 204 ? null : response.json()
}

export function readCloudSession() {
  return chrome.storage.local.get(cloudSessionKey).then((values) => values[cloudSessionKey] ?? null)
}

function toSession(data) {
  if (!data?.user?.id || !data.access_token || !data.refresh_token || !Number.isFinite(data.expires_in)) {
    throw new CloudError('cloudLoginError')
  }
  return {
    userId: data.user.id, email: data.user.email ?? '',
    accessToken: data.access_token, refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  }
}

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

export async function beginGoogleAuth(callback) {
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
  const authorize = new URL('/auth/v1/authorize', config.origin)
  authorize.search = new URLSearchParams({
    provider: 'google', redirect_to: callback.href, code_challenge: challenge,
    code_challenge_method: 's256', prompt: 'select_account',
  })
  return { authorize, verifier }
}

export async function exchangeCloudCode(code, verifier) {
  return toSession(await post('/auth/v1/token?grant_type=pkce', { auth_code: code, code_verifier: verifier }))
}

export async function signInCloud() {
  await chrome.storage.local.setAccessLevel?.({ accessLevel: 'TRUSTED_CONTEXTS' })
  const callback = new URL(chrome.identity.getRedirectURL('auth/callback'))
  const { authorize, verifier } = await beginGoogleAuth(callback)
  const result = await chrome.identity.launchWebAuthFlow({ url: authorize.href, interactive: true })
  if (!result) throw new CloudError('cloudLoginError')
  const redirect = new URL(result)
  const code = redirect.searchParams.get('code')
  if (redirect.origin !== callback.origin || redirect.pathname !== callback.pathname || !code) {
    throw new CloudError('cloudLoginError')
  }
  return exchangeCloudCode(code, verifier)
}

export function saveCloudSession(session) {
  return chrome.storage.local.set({ [cloudSessionKey]: session })
}

export async function refreshCloudSession(session) {
  const next = toSession(await post('/auth/v1/token?grant_type=refresh_token', { refresh_token: session.refreshToken }))
  if (next.userId !== session.userId) throw new CloudError('cloudLoginError')
  return {
    ...next,
    ...(session.loginId && { loginId: session.loginId }),
    ...(Object.hasOwn(session, 'syncEnabled') && { syncEnabled: session.syncEnabled }),
  }
}

export async function freshCloudSession(session) {
  if (session.expiresAt > Date.now() + 60_000) return session
  try {
    const next = await refreshCloudSession(session)
    await saveCloudSession(next)
    return next
  } catch (error) {
    if ([400, 401, 403].includes(error.status)) await chrome.storage.local.remove(cloudSessionKey)
    throw error
  }
}

export async function signOutCloud() {
  const session = await readCloudSession()
  await chrome.storage.local.remove(cloudSessionKey)
  if (session) await revokeCloudSession(session).catch(() => {})
}

export const revokeCloudSession = (session) => post('/auth/v1/logout?scope=local', {}, session.accessToken)

export function exchangeCloudChanges(session, cursor, changes) {
  return post('/rest/v1/rpc/mango_sync', { after_revision: cursor, changes }, session.accessToken)
}
