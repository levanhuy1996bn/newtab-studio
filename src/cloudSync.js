import { create } from 'zustand'
import { cloudAvailable, cloudLock, cloudSessionKey, CloudError, exchangeCloudChanges, freshCloudSession,
  readCloudSession, saveCloudSession, signInCloud, signOutCloud } from './cloudAuth.js'
import { outgoingCloudChanges, validCloudResponse } from './cloudModel.js'
import { applyCloudWork, bindCloudAccount, cloudStatus, loadCloudWork, readCloudSyncOwner, resolveCloudConflict } from './cloudRepository.js'
import { watchStudio } from './studioRepository.js'

const pollInterval = 60_000
const withLock = (run) => navigator.locks.request(cloudLock, run)
const idle = { email: null, syncEnabled: false, syncedAt: 0, syncedThemeId: null,
  themeDesigns: { synced: [], pending: [] }, conflicts: [] }
let syncPending
let statusRequest = 0

const isSyncEnabled = (session, owner) => Boolean(session?.userId && session.userId === owner && session.syncEnabled !== false)

export const useCloudSync = create(() => ({ ...idle, busy: false, error: null }))
const update = useCloudSync.setState

function report(error, fallback = 'cloudUnavailable') {
  update({ error: error instanceof CloudError ? error.code : fallback })
}

async function updateStatus() {
  const request = ++statusRequest
  const session = await readCloudSession()
  const syncEnabled = session && session.syncEnabled !== false ? isSyncEnabled(session, await readCloudSyncOwner()) : false
  const status = syncEnabled ? await cloudStatus(session.userId) : idle
  if (request === statusRequest) update({ ...status, email: session?.email ?? null, syncEnabled })
}

function synchronize(force = false) {
  if (!cloudAvailable() || !navigator.onLine || (!force && document.hidden)) return Promise.resolve()
  if (!syncPending) {
    syncPending = withLock(async () => {
      const session = await readCloudSession()
      if (!session || session.syncEnabled === false || !isSyncEnabled(session, await readCloudSyncOwner())) return
      const work = await loadCloudWork(session.userId)
      const changes = outgoingCloudChanges(work.snapshot, work.state.entries)
      if (!force && !changes.length && Date.now() - work.state.checkedAt < pollInterval) return
      update({ busy: true, error: null })
      try {
        const fresh = await freshCloudSession(session)
        const response = await exchangeCloudChanges(fresh, work.state.cursor, changes)
        if (!validCloudResponse(response, work.state.cursor)) throw new CloudError('cloudUnavailable')
        await applyCloudWork(fresh.userId, work, response)
      } finally {
        update({ busy: false })
      }
    }).then(updateStatus).catch(report).finally(() => { syncPending = undefined })
  }
  return syncPending
}

async function accountAction(operation, fallback) {
  if (!cloudAvailable() || useCloudSync.getState().busy) return false
  update({ busy: true, error: null })
  try {
    await withLock(operation)
    await updateStatus()
    return true
  } catch (error) {
    report(error, fallback)
    return false
  } finally {
    update({ busy: false })
  }
}

export function signInMango() {
  return accountAction(async () => {
    if (await readCloudSession()) return
    const session = await signInCloud()
    await saveCloudSession({ ...session, loginId: crypto.randomUUID(), syncEnabled: false })
  }, 'cloudLoginError')
}

export async function enableCloudSync() {
  const enabled = await accountAction(async () => {
    const session = await readCloudSession()
    if (!session) throw new CloudError('cloudLoginError')
    if (!await bindCloudAccount(session.userId)) throw new CloudError('cloudOtherAccount')
    await saveCloudSession({ ...session, syncEnabled: true })
  })
  if (enabled) await synchronize(true)
}

export function disableCloudSync() {
  return accountAction(async () => {
    const session = await readCloudSession()
    if (session) await saveCloudSession({ ...session, syncEnabled: false })
  })
}

export function signOutMango() {
  return accountAction(signOutCloud)
}

export function syncCloudNow() {
  if (!navigator.onLine) {
    update({ error: 'cloudOffline' })
    return
  }
  return synchronize(true)
}

export async function chooseCloudVersion(key, useCloud) {
  const resolved = await accountAction(async () => {
    const session = await readCloudSession()
    if (isSyncEnabled(session, await readCloudSyncOwner()) && !await resolveCloudConflict(session.userId, key, useCloud)) {
      throw new CloudError('cloudConflictLocalOnly')
    }
  })
  if (resolved) await synchronize(true)
}

export function connectCloudSync() {
  if (!cloudAvailable()) return
  let timer
  const check = () => void synchronize()
  const status = () => void updateStatus().catch(report)
  function onStorage(changes, area) {
    if (area !== 'local' || !Object.hasOwn(changes, cloudSessionKey)) return
    status()
  }
  const stop = watchStudio((event) => {
    const themeChanged = ['selection', 'library', 'restore'].includes(event)
    if (themeChanged || event === 'cloudStatus') status()
    if (themeChanged || event.startsWith('widget:')) {
      window.clearTimeout(timer)
      timer = window.setTimeout(check, 700)
    }
  })
  chrome.storage.onChanged.addListener(onStorage)
  window.addEventListener('online', check)
  document.addEventListener('visibilitychange', check)
  const interval = window.setInterval(check, pollInterval)
  status()
  check()
  return () => {
    stop()
    chrome.storage.onChanged.removeListener(onStorage)
    window.removeEventListener('online', check)
    document.removeEventListener('visibilitychange', check)
    window.clearInterval(interval)
    window.clearTimeout(timer)
  }
}
