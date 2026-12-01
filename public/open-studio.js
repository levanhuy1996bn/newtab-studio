chrome.action.onClicked.addListener(({ windowId }) => {
  void chrome.tabs.create({ windowId, url: chrome.runtime.getURL('index.html') })
})

if (typeof mangoShareOrigin !== 'undefined') {
  chrome.runtime.onMessageExternal.addListener((message, sender, reply) => {
    if (sender.origin !== mangoShareOrigin || !sender.url || new URL(sender.url).pathname !== '/share') return
    if (message?.type === 'mango-share-ping') {
      reply({ ok: true })
      return
    }
    if (message?.type !== 'mango-share-open' || typeof message.token !== 'string' ||
        !/^[a-f0-9]{64}$/.test(message.token)) return
    const page = chrome.runtime.getURL('index.html') + '#mango-share=' + message.token
    chrome.tabs.create({ url: page }).then(() => reply({ ok: true }), () => reply({ ok: false }))
    return true
  })
}
