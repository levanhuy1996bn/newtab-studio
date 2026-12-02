import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseEnv } from 'node:util'

const workerKeys = [
  'RECAPTCHA_PROJECT_ID', 'RECAPTCHA_SITE_KEY', 'RECAPTCHA_API_KEY',
  'VITE_SUPABASE_URL', 'SUPABASE_SECRET_KEY',
]

function deploy() {
  const env = parseEnv(readFileSync(new URL('../.env.local', import.meta.url), 'utf8'))
  const missing = workerKeys.filter((key) => !env[key]?.trim())
  if (missing.length) throw new Error('Missing Worker settings in .env.local: ' + missing.join(', '))

  const directory = mkdtempSync(join(tmpdir(), 'mango-worker-'))
  try {
    const secretFile = join(directory, 'secrets.json')
    const bindings = Object.fromEntries(workerKeys.map((key) => [key, env[key]]))
    writeFileSync(secretFile, JSON.stringify(bindings), { mode: 0o600 })

    const result = spawnSync('npx', ['wrangler', 'deploy', '--secrets-file', secretFile, ...process.argv.slice(2)], {
      stdio: 'inherit',
      cwd: new URL('../', import.meta.url),
    })
    if (result.error) throw result.error
    process.exitCode = result.status ?? 1
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

try {
  deploy()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
