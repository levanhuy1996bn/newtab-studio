export const youtubeOrigin = 'https://www.youtube.com'
export const youtubeSite = { origins: [youtubeOrigin + '/*'] }
export const youtubePlayerMinimum = 200
export const youtubeIdPattern = /^[\w-]{11}$/
const youtubeHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com'])

export function youtubeVideoId(value) {
  if (typeof value !== 'string') return ''
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return ''
    const [, path, segment, ...rest] = url.pathname.split('/')
    if (rest.length) return ''
    const id = url.hostname === 'youtu.be' && !segment ? path
      : youtubeHosts.has(url.hostname) && (path === 'watch' && !segment ? url.searchParams.get('v')
        : ['shorts', 'embed', 'live'].includes(path) && segment)
    return typeof id === 'string' && youtubeIdPattern.test(id) ? id : ''
  } catch {
    return ''
  }
}

export function youtubeEmbedUrl(id) {
  return youtubeOrigin + '/embed/' + id + '?autoplay=1'
}

export async function allowYoutubePlayer() {
  const granted = await chrome.permissions.request(youtubeSite)
  if (!granted) return false
  const appId = chrome.runtime.id
  // Identify Mango only on its own YouTube embed navigations.
  const rule = {
    id: 1001,
    condition: {
      urlFilter: '|https://www.youtube.com/embed/',
      initiatorDomains: [appId],
      resourceTypes: ['sub_frame'],
    },
    action: {
      type: 'modifyHeaders',
      requestHeaders: [{
        header: 'referer', operation: 'set', value: 'https://mango-new-tab-studio.' + appId + '/',
      }],
    },
  }
  await chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [rule.id], addRules: [rule] })
  return true
}
