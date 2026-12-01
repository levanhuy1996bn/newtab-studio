import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readQuoteFeedConfig } from './src/quoteFeedConfig.js'
import { shareOrigin } from './src/themeShare.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const quoteFeed = readQuoteFeedConfig(env)
  const preview = shareOrigin(env.VITE_SHARE_PREVIEW_URL)
  if (env.VITE_SHARE_PREVIEW_URL?.trim() && !preview) throw new Error('VITE_SHARE_PREVIEW_URL must be an HTTPS origin.')
  return {
    base: './',
    define: { __QUOTE_FEED_CONFIG__: JSON.stringify(quoteFeed), __SHARE_PREVIEW_ORIGIN__: JSON.stringify(preview) },
    plugins: [react(), tailwindcss(), quoteFeed && {
      name: 'cloud-extension-manifest',
      apply: 'build',
      generateBundle() {
        const manifest = JSON.parse(readFileSync(new URL('./public/manifest.json', import.meta.url), 'utf8'))
        const csp = manifest.content_security_policy
        csp.extension_pages = csp.extension_pages.replace(/connect-src [^;]+/, '$& ' + quoteFeed.origin)
        if (preview) {
          manifest.externally_connectable = { matches: [preview + '/*'] }
          const background = readFileSync(new URL('./public/open-studio.js', import.meta.url), 'utf8')
          this.emitFile({ type: 'asset', fileName: 'open-studio.js',
            source: 'const mangoShareOrigin = ' + JSON.stringify(preview) + '\n' + background })
        }
        this.emitFile({ type: 'asset', fileName: 'manifest.json', source: JSON.stringify(manifest, null, 2) + '\n' })
      },
    }],
    build: { target: 'chrome111' },
  }
})
