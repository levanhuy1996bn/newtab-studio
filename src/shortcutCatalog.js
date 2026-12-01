const brands = [
  ['YouTube', 'https://www.youtube.com/', 'youtube', ['youtube.com', 'youtu.be']],
  ['Gmail', 'https://mail.google.com/', 'gmail', ['mail.google.com', 'gmail.com']],
  ['Maps', 'https://maps.google.com/', 'maps', ['maps.google.com']],
  ['Wikipedia', 'https://www.wikipedia.org/', 'wikipedia', ['wikipedia.org']],
  ['Facebook', 'https://www.facebook.com/', 'facebook', ['facebook.com', 'fb.com']],
  ['ChatGPT', 'https://chatgpt.com/', 'chatgpt', ['chatgpt.com', 'chat.openai.com']],
  ['Instagram', 'https://www.instagram.com/', 'instagram', ['instagram.com']],
  ['LinkedIn', 'https://www.linkedin.com/', 'linkedin', ['linkedin.com']],
  ['Steam', 'https://store.steampowered.com/', 'steam', ['steampowered.com', 'steamcommunity.com']],
]

export const starterShortcuts = brands.map(([label, url]) => ({ label, url }))
const assetBase = typeof __MANGO_ASSET_BASE__ === 'undefined' ? './' : __MANGO_ASSET_BASE__

export function bundledShortcutIcon(url) {
  const { hostname, pathname } = new URL(url)
  const entry = brands.find(([, , , hosts]) =>
    hosts.some((host) => hostname === host || hostname.endsWith('.' + host)))
  const isGoogleMaps = (hostname === 'google.com' || hostname === 'www.google.com')
    && /^\/maps(?:\/|$)/.test(pathname)
  const icon = entry?.[2] ?? (isGoogleMaps ? 'maps' : null)
  return icon ? assetBase + 'shortcut-icons/' + icon + '.png' : null
}
