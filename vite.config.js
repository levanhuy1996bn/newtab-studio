import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readQuoteFeedConfig } from './src/quoteFeedConfig.js'

export default defineConfig(({ mode }) => {
  const quoteFeed = readQuoteFeedConfig(loadEnv(mode, process.cwd(), 'VITE_SUPABASE_'))
  return {
    base: './',
    define: { __QUOTE_FEED_CONFIG__: JSON.stringify(quoteFeed) },
    plugins: [react(), tailwindcss(), quoteFeed && {
      name: 'daily-quote-manifest',
      apply: 'build',
      generateBundle() {
        const manifest = JSON.parse(readFileSync(new URL('./public/manifest.json', import.meta.url), 'utf8'))
        const csp = manifest.content_security_policy
        csp.extension_pages = csp.extension_pages.replace(/connect-src [^;]+/, '$& ' + quoteFeed.origin)
        this.emitFile({ type: 'asset', fileName: 'manifest.json', source: JSON.stringify(manifest, null, 2) + '\n' })
      },
    }],
    build: { target: 'chrome111' },
  }
})
