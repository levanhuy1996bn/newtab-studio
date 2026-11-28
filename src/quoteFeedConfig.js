export function readQuoteFeedConfig(env) {
  const url = env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url && !key) return null
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) || !/^sb_publishable_[\w-]+$/.test(key)) {
    throw new Error('Set both VITE_SUPABASE_URL (the HTTPS project URL on supabase.co) and VITE_SUPABASE_PUBLISHABLE_KEY.')
  }
  return { origin: url, key }
}
