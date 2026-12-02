import { cpSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readQuoteFeedConfig } from '../src/quoteFeedConfig.js'

const web = fileURLToPath(new URL('.', import.meta.url))
const repo = resolve(web, '..')
const outDir = resolve(repo, 'dist-share')
const assets = ['backgrounds', 'fonts', 'icons', 'shortcut-icons', 'snow-crystal.svg']
const defaultStoreId = 'mmlfmhhcjollmppomabefiddpnioleed'

function sitePolicy(config, captcha = false) {
  const google = captcha ? ' https://www.google.com/recaptcha/' : ''
  return [
    "default-src 'self'",
    "script-src 'self'" + google + (captcha ? ' https://www.gstatic.com/recaptcha/' : ''),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self'" + (config ? ' ' + config.origin : '') + google,
    'frame-src https://www.youtube.com' + google + (captcha ? ' https://recaptcha.google.com/recaptcha/' : ''),
    "frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
  ].join('; ')
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, repo, 'VITE_')
  const config = readQuoteFeedConfig(env)
  const extensionId = env.VITE_SHARE_EXTENSION_ID?.trim() || defaultStoreId
  if (!/^[a-p]{32}$/.test(extensionId)) throw new Error('VITE_SHARE_EXTENSION_ID must be a Chrome extension ID.')

  return {
    root: web,
    envDir: repo,
    publicDir: 'static',
    resolve: { alias: [{ find: /^\/(fonts\/[^/]+|snow-crystal\.svg)$/, replacement: resolve(repo, 'public') + '/$1' }] },
    server: { fs: { allow: [repo] } },
    define: {
      __QUOTE_FEED_CONFIG__: JSON.stringify(config),
      __SHARE_EXTENSION_ID__: JSON.stringify(extensionId),
      __MANGO_ASSET_BASE__: JSON.stringify('/'),
    },
    plugins: [react(), tailwindcss(), {
      name: 'shared-preview-static-assets',
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          const path = new URL(request.url, 'http://localhost').pathname
          if (assets.includes(path.split('/')[1]) && existsSync(resolve(repo, 'public', '.' + path))) {
            request.url = '/@fs/' + resolve(repo, 'public', '.' + path) + new URL(request.url, 'http://localhost').search
          }
          next()
        })
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: '_headers', source: `/*
  Referrer-Policy: strict-origin
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex, nofollow
  Content-Security-Policy: ${sitePolicy(config)}
/pro/contact
  ! Content-Security-Policy
  Content-Security-Policy: ${sitePolicy(config, true)}
/pro/contact/
  ! Content-Security-Policy
  Content-Security-Policy: ${sitePolicy(config, true)}
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/backgrounds/*
  Cache-Control: public, max-age=86400
/pro-previews/*
  Cache-Control: public, max-age=86400
/pro/support
  Cache-Control: no-store
  ! Referrer-Policy
  Referrer-Policy: no-referrer
/pro/support/
  Cache-Control: no-store
  ! Referrer-Policy
  Referrer-Policy: no-referrer
/admin
  Cache-Control: no-store
  ! Referrer-Policy
  Referrer-Policy: no-referrer
/admin/*
  Cache-Control: no-store
  ! Referrer-Policy
  Referrer-Policy: no-referrer
` })
      },
      writeBundle() {
        for (const asset of assets) cpSync(resolve(repo, 'public', asset), resolve(outDir, asset), { recursive: true })
      },
    }],
    build: { outDir, emptyOutDir: true, target: 'chrome111' },
  }
})
