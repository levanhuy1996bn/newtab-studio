import { createContext, useContext, useEffect, useState } from 'react'
import { cloudAvailable, cloudSessionKey, readCloudSession } from './cloudAuth.js'
import { clearProWallpapers, isProWallpaper, loadProWallpaper } from './proWallpapers.js'

const ProAccount = createContext(null)

export function ProWallpapers({ children }) {
  const [account, setAccount] = useState(() => cloudAvailable() ? undefined : null)
  useEffect(() => {
    if (!cloudAvailable()) return
    let active = true
    let read = 0
    function check() {
      const request = ++read
      readCloudSession().then((session) => {
        if (active && request === read) setAccount(session ? { id: session.userId } : null)
      }).catch(() => {
        if (active && request === read) setAccount(null)
      })
    }
    function changed(changes, area) {
      const change = changes[cloudSessionKey]
      if (area !== 'local' || !change) return
      if (change.oldValue?.userId !== change.newValue?.userId || change.oldValue?.loginId !== change.newValue?.loginId) {
        read++
        clearProWallpapers()
        setAccount(change.newValue ? { id: change.newValue.userId } : null)
      }
    }
    chrome.storage.onChanged.addListener(changed)
    check()
    return () => {
      active = false
      chrome.storage.onChanged.removeListener(changed)
      clearProWallpapers()
    }
  }, [])
  return <ProAccount.Provider value={account}>{children}</ProAccount.Provider>
}

export const useProAccount = () => useContext(ProAccount)

export function useProWallpaper(id) {
  const account = useContext(ProAccount)
  const [picture, setPicture] = useState(null)
  useEffect(() => {
    if (!account || !isProWallpaper(id)) return
    let active = true
    let request = 0
    const check = async () => {
      if (document.hidden) return
      const sequence = ++request
      const result = await loadProWallpaper(account.id, id)
      if (active && sequence === request) setPicture({ account, id, ...result })
    }
    void check()
    const timer = window.setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', check)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('online', check)
    }
  }, [account, id])
  if (account === undefined) return { status: 'loading' }
  if (!account) return { status: 'locked' }
  return picture?.account === account && picture?.id === id ? picture : { status: 'loading' }
}
