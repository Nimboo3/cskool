import type { ExpoConfig } from '@expo/config'

// Load static base from app.json and inject secrets from env at build time.
// This keeps keys out of git; use .env (gitignored) or CI variables.
const base = require('./app.json')?.expo ?? {}

const config: ExpoConfig = {
  ...base,
  extra: {
    ...(base.extra ?? {}),
    // Prefer env at build time; fallback to app.json values if provided locally
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? base.extra?.supabaseUrl ?? '',
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? base.extra?.supabaseAnonKey ?? '',
  },
}

export default config
