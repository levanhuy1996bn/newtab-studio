import { cloudLock, cloudSessionKey, freshCloudSession, readCloudSession, refreshCloudSession, revokeCloudSession, signInCloud } from './cloudAuth.js'

const reportSessionKey = cloudSessionKey + ':community-report'

export function readReportSession() {
  return chrome.storage.local.get(reportSessionKey).then((values) => values[reportSessionKey] ?? null)
}

export function signInForReport() {
  return navigator.locks.request(cloudLock, async () => {
    const existing = await readCloudSession() ?? await readReportSession()
    if (existing) return existing
    const session = await signInCloud()
    await chrome.storage.local.set({ [reportSessionKey]: session })
    return session
  })
}

export function signOutOfReport() {
  return navigator.locks.request(cloudLock, async () => {
    const session = await readReportSession()
    await chrome.storage.local.remove(reportSessionKey)
    if (session) void revokeCloudSession(session).catch(() => {})
  })
}

export async function reportAccessToken() {
  const sync = await readCloudSession()
  if (sync) return (await freshCloudSession(sync)).accessToken
  const session = await readReportSession()
  if (!session) return null
  if (session.expiresAt > Date.now() + 60_000) return session.accessToken
  try {
    const refreshed = await refreshCloudSession(session)
    await chrome.storage.local.set({ [reportSessionKey]: refreshed })
    return refreshed.accessToken
  } catch (error) {
    if (![400, 401, 403].includes(error.status)) throw error
    await chrome.storage.local.remove(reportSessionKey)
    return null
  }
}
