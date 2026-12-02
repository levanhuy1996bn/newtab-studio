import assert from 'node:assert/strict'
import test from 'node:test'
import { contactCaptchaToken } from '../web/contactCaptcha.js'

test('Contact waits for Google to install execute after the loader has loaded', async (t) => {
  const enterprise = {
    ready(callback) {
      assert.equal(enterprise.execute, undefined)
      queueMicrotask(() => {
        enterprise.execute = async (key, options) => {
          assert.equal(key, 'test-site')
          assert.deepEqual(options, { action: 'support_contact' })
          return 'issued-test-token'
        }
        callback()
      })
    },
  }
  const sdkScript = { remove: () => assert.fail('The SDK loader should remain installed') }
  const globals = {
    window: { grecaptcha: { enterprise } },
    document: { createElement: () => sdkScript, head: { append: (script) => script.onload() } },
  }
  for (const [name, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, name, { configurable: true, value })
    t.after(() => { delete globalThis[name] })
  }
  const requests = t.mock.method(globalThis, 'fetch', async () => Response.json({ siteKey: 'test-site' }))
  assert.equal(await contactCaptchaToken(), 'issued-test-token')
  assert.equal(await contactCaptchaToken(), 'issued-test-token')
  assert.equal(requests.mock.callCount(), 1)
})
