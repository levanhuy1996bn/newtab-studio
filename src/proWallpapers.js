import { cloudAvailable, cloudLock, freshCloudSession, readCloudSession } from './cloudAuth.js'

export const newProWallpapers = [
  ['pro-lighthouse', 'Lighthouse Through the Storm', 'Hải đăng giữa bão', '203449 415d75 f6ce86', 50, ['landscape']],
  ['pro-glasshouse', 'Glasshouse in the Rain', 'Nhà kính trong mưa', '18332b 426957 e6cb91', 50, ['nature', 'landscape']],
  ['pro-aurora', 'Aurora Lake', 'Hồ dưới cực quang', '183242 3b676b 9ee7c5', 50, ['sky', 'landscape']],
]

export const proThemeIds = [
  ...newProWallpapers.map(([id]) => id),
  'karst-lake-temple', 'castle-at-blue-hour', 'roofs-in-the-clouds', 'stone-village-square',
]
const proIds = new Set(proThemeIds.map((id) => 'bundled:' + id))

export const isProWallpaper = (id) => proIds.has(id)

const config = typeof __QUOTE_FEED_CONFIG__ === 'undefined' ? null : __QUOTE_FEED_CONFIG__
const accessKey = config && 'nts.proWallpaperAccess:' + config.origin
const accessLifetime = 5 * 60_000
const images = new Map()
let memoryAccess

async function wallpaperAccess(session, headers) {
  const storage = chrome.storage.session
  const cached = (await storage?.get(accessKey).catch(() => null))?.[accessKey] ?? memoryAccess
  const loginId = session.loginId ?? null
  if (cached?.userId === session.userId && cached.loginId === loginId && cached.until > Date.now()) return cached.status

  const response = await fetch(config.origin + '/rest/v1/rpc/mango_has_pro_wallpaper_trial', {
    headers, credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) return 'error'
  const status = await response.json() === true ? 'ready' : 'locked'
  memoryAccess = { userId: session.userId, loginId, status, until: Date.now() + accessLifetime }
  await storage?.set({ [accessKey]: memoryAccess }).catch(() => {})
  return status
}

export async function loadProWallpaper(userId, id) {
  if (!userId || !isProWallpaper(id) || !config || !cloudAvailable()) return { status: 'locked' }
  const key = userId + ':' + id
  const entry = images.get(key) ?? {}
  if (entry.pending) return entry.pending
  const result = navigator.locks.request(cloudLock, async () => {
    const session = await readCloudSession()
    if (session?.userId !== userId) return { status: 'locked' }
    const current = await freshCloudSession(session)
    const headers = { apikey: config.key, Authorization: 'Bearer ' + current.accessToken }
    const status = await wallpaperAccess(current, headers)
    if (status !== 'ready') return { status }
    if (entry.blob) return { status: 'ready', blob: entry.blob }

    const file = id.slice('bundled:'.length) + '.webp'
    const response = await fetch(config.origin + '/storage/v1/object/authenticated/mango-pro-wallpapers/' + file, {
      headers, credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(15000),
    })
    if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'image/webp') return { status: 'error' }
    const blob = await response.blob()
    return blob.size ? { status: 'ready', blob } : { status: 'error' }
  }).catch(() => ({ status: 'error' }))

  entry.pending = result
  images.set(key, entry)
  const resolved = await result
  entry.pending = null
  entry.blob = resolved.blob
  if (resolved.status !== 'ready' && images.get(key) === entry) images.delete(key)
  return resolved
}

export function clearProWallpapers() {
  images.clear()
  memoryAccess = undefined
}
