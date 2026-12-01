import { cloudLock, freshCloudSession, readCloudSession } from './cloudAuth.js'
import { normalizeSearch, themesById } from './themeCatalog.js'
import { readShareSnapshot } from './themeShare.js'
import { bundledById } from './background.js'
import { reportAccessToken } from './communityReportAuth.js'

const config = typeof __QUOTE_FEED_CONFIG__ === 'undefined' ? null : __QUOTE_FEED_CONFIG__
export const communityAvailable = Boolean(config)
export const reviewStatuses = ['pending', 'approved', 'rejected']
export const communityStatusKey = { pending: 'communityPending', approved: 'communityApproved', rejected: 'communityRejected' }
export const communityDescriptionLimit = 280
export const communityReportReasons = ['spam', 'abuse', 'privacy', 'copyright', 'other']

const cacheKey = 'nts.communityCatalog:v1:' + config?.origin
const cacheLifetime = 15 * 60 * 1000
const cacheLimit = 24
const inflight = new Map()
const cleanQuery = (query) => normalizeSearch(query.trim()).slice(0, 80)
const requestErrors = {
  401: 'communitySignIn', 402: 'communityQuota', 403: 'communityForbidden',
  409: 'communityDecisionChanged', 429: 'communityLimit',
}
const submissionLimitMessages = new Map([
  ['community_daily_limit', 'communityDailyLimit'],
  ['community_monthly_limit', 'communityMonthlyLimit'],
  ['community_pending_limit', 'communityPendingLimit'],
  ['community_account_limit', 'communityAccountLimit'],
])

function problem(code) {
  return Object.assign(new Error(code), { code })
}

async function request(action, body, token) {
  if (!config) throw problem('communityUnavailable')
  const response = await fetch(config.origin + '/rest/v1/rpc/mango_community_' + action, {
    method: 'POST', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(15000),
    headers: { apikey: config.key, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    if (action === 'submit' && response.status === 429) {
      const error = await response.json().catch(() => null)
      throw problem(submissionLimitMessages.get(error?.message) ?? 'communityLimit')
    }
    if (action === 'report' && [401, 403].includes(response.status)) throw problem('communityReportSignIn')
    if (action === 'report_decide' && response.status === 409) throw problem('communityReportChanged')
    const error = response.status === 400 && action === 'submit' ? 'communityInvalid' : requestErrors[response.status]
    throw problem(error || 'communityUnavailable')
  }
  return response.json()
}

function withAccount(action, body = {}) {
  return navigator.locks.request(cloudLock, async () => {
    const session = await readCloudSession()
    if (!session) throw problem('communitySignIn')
    const { accessToken } = await freshCloudSession(session)
    return request(action, body, accessToken)
  })
}

function readCatalogPage(value) {
  if (!Array.isArray(value?.items)) throw problem('communityUnavailable')
  const items = value.items.filter((item) => Number.isSafeInteger(item?.id) && themesById.has(item.presetId)
    && typeof item.name === 'string').map(({ id, presetId, pictureId, name }) => ({
    id, presetId, pictureId: bundledById.has(pictureId) ? pictureId : null, name,
  }))
  return { items, next: Number.isSafeInteger(value.next) && value.next > 0 ? value.next : null }
}

async function cachedPages() {
  try {
    const value = (await chrome.storage.local.get(cacheKey))[cacheKey]
    return Array.isArray(value) ? value.filter((page) => page?.expires > Date.now()) : []
  } catch { return [] }
}

function rememberPage(key, data) {
  if (!globalThis.chrome?.storage?.local || !globalThis.navigator?.locks) return
  return navigator.locks.request(cacheKey, async () => {
    const existing = (await cachedPages()).filter((page) => page.key !== key)
    await chrome.storage.local.set({ [cacheKey]: [{ key, data, expires: Date.now() + cacheLifetime }, ...existing].slice(0, cacheLimit) })
  }).catch(() => {})
}

export function listCommunityThemes(query, cursor) {
  const p_query = cleanQuery(query)
  const key = JSON.stringify([p_query, cursor])
  if (!inflight.has(key)) {
    const load = async () => {
      const hit = (await cachedPages()).find((page) => page.key === key)
      if (hit) return readCatalogPage(hit.data)
      const data = readCatalogPage(await request('list', { p_query, p_before: cursor }))
      await rememberPage(key, data)
      return data
    }
    inflight.set(key, load().finally(() => inflight.delete(key)))
  }
  return inflight.get(key)
}

export async function loadCommunityTheme(id) {
  const item = await request('read', { p_id: id })
  if (!item) throw problem('communityMissing')
  const snapshot = readShareSnapshot(item.snapshot)
  if (!snapshot) throw problem('communityUnavailable')
  return { ...item, snapshot }
}

export const submitCommunityTheme = (source, snapshot, description) =>
  withAccount('submit', { p_source: source, p_snapshot: snapshot, p_description: description.trim() })
export const listMyCommunityThemes = () => withAccount('mine')

export function submitCommunityReport(themeId, reason, details) {
  return navigator.locks.request(cloudLock, async () => {
    const token = await reportAccessToken()
    if (!token) throw problem('communityReportSignIn')
    const result = await request('report', { p_theme_id: themeId, p_reason: reason, p_details: details.trim() }, token)
    if (result?.status === 'unavailable') throw problem('communityMissing')
    if (!['submitted', 'duplicate'].includes(result?.status)) throw problem('communityUnavailable')
    return result.status
  })
}

export function createCommunityReviewApi(withToken) {
  const run = (action, body = {}) => withToken((token) => request(action, body, token))
  async function read(action, id) {
    const item = await run(action, { p_id: id })
    if (!item) throw problem('communityMissing')
    const snapshot = readShareSnapshot(item.snapshot)
    if (!snapshot) throw problem('communityUnavailable')
    return { ...item, snapshot }
  }
  return {
    canReview: () => run('can_review'),
    list: (status, cursor) => run('queue', { p_status: status, p_before: cursor }),
    read: (id) => read('review_read', id),
    decide: (item, status, reason) => run('decide', {
      p_id: item.id, p_updated_at: item.updatedAt, p_status: status, p_reason: reason.trim(),
    }),
    reports: {
      list: (queue, cursor) => run('report_queue', { p_queue: queue, p_before: cursor }),
      read: (id) => read('report_read', id),
      decide: (id, decision) => run('report_decide', { p_id: id, p_decision: decision }),
    },
  }
}
