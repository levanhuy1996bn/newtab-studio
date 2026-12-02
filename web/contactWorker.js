import { contactApiPath, contactCaptchaAction } from './contactConfig.js'

const maxBodyBytes = 24 * 1024
const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const trackingPattern = /^[0-9a-f]{64}$/
const ticketCodePattern = /^MNG-[0-9A-F]{12}$/

function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}

async function readSubmission(request) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json' || !request.body) return null
  const reader = request.body.getReader()
  const bytes = new Uint8Array(maxBodyBytes)
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (size + value.byteLength > maxBodyBytes) {
      await reader.cancel()
      return null
    }
    bytes.set(value, size)
    size += value.byteLength
  }
  return JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)))
}

function validSubmission(input) {
  return input && ['id', 'token', 'email', 'subject', 'message', 'captcha'].every((field) => typeof input[field] === 'string')
    && uuidPattern.test(input.id) && trackingPattern.test(input.token)
    && input.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)
    && input.subject.trim().length >= 3 && input.subject.length <= 120
    && input.message.trim().length >= 10 && input.message.length <= 3000
    && input.captcha.length > 0 && input.captcha.length <= 8192
}

async function verifyCaptcha(request, url, env, captcha) {
  const assessmentUrl = new URL(`https://recaptchaenterprise.googleapis.com/v1/projects/${encodeURIComponent(env.RECAPTCHA_PROJECT_ID)}/assessments`)
  assessmentUrl.searchParams.set('key', env.RECAPTCHA_API_KEY)
  const response = await fetch(assessmentUrl, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ event: {
      token: captcha,
      siteKey: env.RECAPTCHA_SITE_KEY,
      expectedAction: contactCaptchaAction,
      userAgent: request.headers.get('User-Agent') ?? undefined,
      userIpAddress: request.headers.get('CF-Connecting-IP') ?? undefined,
    } }),
  })
  if (!response.ok) throw new Error('Assessment unavailable')
  const result = await response.json()
  return result?.tokenProperties?.valid === true
    && result.tokenProperties.action === contactCaptchaAction
    && result.tokenProperties.hostname === url.hostname
    && typeof result.riskAnalysis?.score === 'number'
    && result.riskAnalysis.score >= 0.5
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== contactApiPath) return env.ASSETS.fetch(request)
    if (request.method !== 'GET' && request.method !== 'POST') {
      return json({ error: 'supportInvalid' }, 405)
    }

    const { RECAPTCHA_SITE_KEY, RECAPTCHA_PROJECT_ID, RECAPTCHA_API_KEY, VITE_SUPABASE_URL, SUPABASE_SECRET_KEY } = env
    if (!RECAPTCHA_SITE_KEY || !RECAPTCHA_PROJECT_ID || !RECAPTCHA_API_KEY || !VITE_SUPABASE_URL?.startsWith('https://')
      || !SUPABASE_SECRET_KEY?.startsWith('sb_secret_')) {
      return json({ error: 'supportCaptchaUnavailable' }, 503)
    }
    if (request.method === 'GET') return json({ siteKey: RECAPTCHA_SITE_KEY })
    if (request.headers.get('Origin') !== url.origin) return json({ error: 'supportInvalid' }, 403)

    const input = await readSubmission(request).catch(() => null)
    if (!validSubmission(input)) return json({ error: 'supportInvalid' }, 400)
    const verified = await verifyCaptcha(request, url, env, input.captcha).catch(() => null)
    if (verified === null) return json({ error: 'supportCaptchaUnavailable' }, 503)
    if (!verified) return json({ error: 'supportCaptchaRejected' }, 403)

    const response = await fetch(new URL('/rest/v1/rpc/mango_support_submit_tracked', VITE_SUPABASE_URL), {
      method: 'POST',
      redirect: 'manual',
      headers: { apikey: SUPABASE_SECRET_KEY, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        p_request_id: input.id, p_tracking_token: input.token,
        p_email: input.email, p_subject: input.subject, p_message: input.message,
      }),
    }).catch(() => null)
    if (!response?.ok) {
      const status = response?.status
      const error = { 400: 'supportInvalid', 409: 'supportChanged', 429: 'supportLimit' }[status]
      return error ? json({ error }, status) : json({ error: 'supportUnavailable' }, 503)
    }
    const code = await response.json().catch(() => null)
    return typeof code === 'string' && ticketCodePattern.test(code)
      ? json({ code }, 201) : json({ error: 'supportUnavailable' }, 503)
  },
}
