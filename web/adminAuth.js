import { beginGoogleAuth, CloudError, cloudSessionKey, exchangeCloudCode, refreshCloudSession, revokeCloudSession } from '../src/cloudAuth.js'

export const adminCallbackPath = '/admin/auth/callback'
const sessionKey = cloudSessionKey + ':web-admin'
const attemptKey = sessionKey + ':pkce'
const attemptLifetime = 15 * 60 * 1000
let refreshing

function readStored(key) {
  try { return JSON.parse(sessionStorage.getItem(key)) } catch { return null }
}

function adminDestination(path) {
  return ['/admin/reports', '/admin/support'].includes(path)
    || /^\/admin\/community(?:\?status=(pending|approved|rejected))?$/.test(path) ? path : '/admin'
}

export function readAdminSession() {
  const session = readStored(sessionKey)
  if (typeof session?.userId !== 'string' || typeof session.accessToken !== 'string'
    || typeof session.refreshToken !== 'string' || !Number.isFinite(session.expiresAt)) return null
  return session
}

export async function startAdminSignIn(path) {
  const { authorize, verifier } = await beginGoogleAuth(new URL(adminCallbackPath, location.origin))
  sessionStorage.setItem(attemptKey, JSON.stringify({ verifier, started: Date.now(), path: adminDestination(path) }))
  location.assign(authorize.href)
}

export async function finishAdminSignIn() {
  const attempt = readStored(attemptKey)
  const params = new URLSearchParams(location.search)
  history.replaceState(null, '', adminDestination(attempt?.path))
  sessionStorage.removeItem(attemptKey)
  const code = params.get('code')
  if (!code || !/^[\w-]{43}$/.test(attempt?.verifier || '')
    || !Number.isFinite(attempt.started) || Date.now() - attempt.started >= attemptLifetime
    || params.has('error') || params.has('error_code')) throw new CloudError('cloudLoginError')
  const session = await exchangeCloudCode(code, attempt.verifier)
  sessionStorage.setItem(sessionKey, JSON.stringify(session))
  return session
}

async function freshAdminSession() {
  const session = readAdminSession()
  if (!session) throw new CloudError('adminSignInRequired')
  if (session.expiresAt > Date.now() + 60_000) return session
  if (!refreshing) refreshing = refreshCloudSession(session).then((next) => {
    if (readAdminSession()?.refreshToken !== session.refreshToken) throw new CloudError('adminSignInRequired')
    sessionStorage.setItem(sessionKey, JSON.stringify(next))
    return next
  }).catch((error) => {
    if ([400, 401, 403].includes(error.status)) {
      if (readAdminSession()?.refreshToken === session.refreshToken) sessionStorage.removeItem(sessionKey)
      throw new CloudError('adminSignInRequired')
    }
    if (error.status === 402) throw new CloudError('communityQuota')
    throw new CloudError('communityUnavailable')
  }).finally(() => { refreshing = null })
  return refreshing
}

export async function withAdminToken(work) {
  const session = await freshAdminSession()
  try { return await work(session.accessToken) }
  catch (error) {
    if (error.code === 'communitySignIn') {
      if (readAdminSession()?.accessToken === session.accessToken) sessionStorage.removeItem(sessionKey)
      throw new CloudError('adminSignInRequired')
    }
    throw error
  }
}

export function signOutAdmin() {
  const session = readAdminSession()
  sessionStorage.removeItem(sessionKey)
  sessionStorage.removeItem(attemptKey)
  if (session) void revokeCloudSession(session).catch(() => {})
}
