import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../web/contactWorker.js'
import { contactApiPath, contactCaptchaAction } from '../web/contactConfig.js'

const origin = 'https://mango.example'
const env = {
  RECAPTCHA_SITE_KEY: 'test-site', RECAPTCHA_PROJECT_ID: 'test-project',
  RECAPTCHA_API_KEY: 'test-google-key', VITE_SUPABASE_URL: 'https://database.example',
  SUPABASE_SECRET_KEY: 'sb_secret_test',
}
const submission = {
  id: 'a05e9c0c-4e14-4a55-bca6-92dfe2ac15c9', token: 'a'.repeat(64),
  email: 'guest@example.test', subject: 'Help with my theme',
  message: 'My theme will not open.', captcha: 'test-captcha-token',
}
const assessment = {
  tokenProperties: { valid: true, action: contactCaptchaAction, hostname: 'mango.example' },
  riskAnalysis: { score: 0.9 },
}

function post(body = submission, from = origin) {
  return new Request(origin + contactApiPath, {
    method: 'POST',
    headers: { Origin: from, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

test('Contact exposes only the site key and passes through static requests', async () => {
  const response = await worker.fetch(new Request(origin + contactApiPath), env)
  assert.deepEqual(await response.json(), { siteKey: env.RECAPTCHA_SITE_KEY })
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal((await worker.fetch(post(), {})).status, 503)
  const asset = await worker.fetch(new Request(origin + '/pro/support'), {
    ASSETS: { fetch: (request) => new Response(new URL(request.url).pathname) },
  })
  assert.equal(await asset.text(), '/pro/support')
})

test('Contact rejects malformed, oversized or cross-origin submissions before any assessment', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected upstream request'))
  assert.equal((await worker.fetch(post({ ...submission, captcha: undefined }), env)).status, 400)
  assert.equal((await worker.fetch(post({ ...submission, message: 'x'.repeat(25000) }), env)).status, 400)
  assert.equal((await worker.fetch(post(submission, 'https://other.example'), env)).status, 403)
  assert.equal(fetch.mock.callCount(), 0)
})

test('Contact does not create tickets if Google rejects a token or is unavailable', async (t) => {
  const results = [
    { ...assessment, tokenProperties: { ...assessment.tokenProperties, valid: false } },
    { ...assessment, tokenProperties: { ...assessment.tokenProperties, action: 'other' } },
    { ...assessment, tokenProperties: { ...assessment.tokenProperties, hostname: 'other.example' } },
    { ...assessment, riskAnalysis: { score: 0.3 } },
    { ...assessment, riskAnalysis: {} },
  ]
  const fetch = t.mock.method(globalThis, 'fetch', (url) => {
    assert.equal(url.hostname, 'recaptchaenterprise.googleapis.com')
    return results.length ? Response.json(results.shift()) : new Response(null, { status: 429 })
  })
  for (let index = 0; index < 5; index++) {
    const response = await worker.fetch(post(), env)
    assert.equal(response.status, 403)
    assert.deepEqual(await response.json(), { error: 'supportCaptchaRejected' })
  }
  assert.equal((await worker.fetch(post(), env)).status, 503)
  assert.equal(fetch.mock.callCount(), 6)
})

test('Contact verifies the submission before sending only ticket fields to Supabase', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.redirect, 'manual')
    if (url.hostname === 'recaptchaenterprise.googleapis.com') {
      assert.equal(url.searchParams.get('key'), env.RECAPTCHA_API_KEY)
      assert.deepEqual(JSON.parse(options.body), {
        event: { token: submission.captcha, siteKey: env.RECAPTCHA_SITE_KEY, expectedAction: contactCaptchaAction },
      })
      return Response.json(assessment)
    }
    assert.equal(url.href, env.VITE_SUPABASE_URL + '/rest/v1/rpc/mango_support_submit_tracked')
    assert.equal(options.headers.apikey, env.SUPABASE_SECRET_KEY)
    assert.deepEqual(JSON.parse(options.body), {
      p_request_id: submission.id, p_tracking_token: submission.token,
      p_email: submission.email, p_subject: submission.subject, p_message: submission.message,
    })
    return Response.json('MNG-012345ABCDEF')
  })
  const response = await worker.fetch(post(), env)
  assert.equal(response.status, 201)
  assert.deepEqual(await response.json(), { code: 'MNG-012345ABCDEF' })
  assert.equal(fetch.mock.callCount(), 2)
})

test('Contact rejects upstream redirects without forwarding credentials', async (t) => {
  for (const redirectHost of ['recaptchaenterprise.googleapis.com', 'database.example']) {
    const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
      assert.equal(options.redirect, 'manual')
      if (url.hostname === redirectHost) return Response.redirect('https://other.example', 307)
      assert.equal(url.hostname, 'recaptchaenterprise.googleapis.com')
      return Response.json(assessment)
    })
    try {
      const response = await worker.fetch(post(), env)
      assert.equal(response.status, 503)
      assert.equal(fetch.mock.callCount(), redirectHost === 'database.example' ? 2 : 1)
    } finally {
      fetch.mock.restore()
    }
  }
})
