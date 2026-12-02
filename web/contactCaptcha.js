import { contactApiPath, contactCaptchaAction } from './contactConfig.js'

let captchaSetup

function withTimeout(task, ms) {
  let timer
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Verification timed out')), ms) })
  return Promise.race([task, timeout]).finally(() => clearTimeout(timer))
}

async function setupCaptcha() {
  const config = await fetch(contactApiPath, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
  if (!config.ok) throw new Error('Verification unavailable')
  const { siteKey } = await config.json()
  if (typeof siteKey !== 'string' || !siteKey) throw new Error('Verification unavailable')

  const script = document.createElement('script')
  script.src = 'https://www.google.com/recaptcha/enterprise.js?hl=en&render=' + encodeURIComponent(siteKey)
  try {
    const api = await withTimeout(new Promise((resolve, reject) => {
      script.onerror = () => reject(new Error('Verification unavailable'))
      script.onload = () => {
        const captcha = window.grecaptcha?.enterprise
        if (typeof captcha?.ready !== 'function') {
          reject(new Error('Verification unavailable'))
          return
        }
        captcha.ready(() => {
          const api = window.grecaptcha?.enterprise
          if (typeof api?.execute === 'function') resolve(api)
          else reject(new Error('Verification unavailable'))
        })
      }
      document.head.append(script)
    }), 10000)
    return { api, siteKey }
  } catch (problem) {
    script.remove()
    throw problem
  }
}

export async function contactCaptchaToken() {
  captchaSetup ??= setupCaptcha().catch((problem) => {
    captchaSetup = undefined
    throw problem
  })
  try {
    const { api, siteKey } = await captchaSetup
    const token = await withTimeout(api.execute(siteKey, { action: contactCaptchaAction }), 10000)
    if (typeof token !== 'string' || !token) throw new Error('Verification unavailable')
    return token
  } catch {
    throw Object.assign(new Error('Verification unavailable'), { code: 'supportCaptchaUnavailable' })
  }
}
