import { createBrowserClient } from "@supabase/ssr"

const FALLBACK_URL = "https://placeholder.supabase.co"
const FALLBACK_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder"

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return createBrowserClient(
    url?.startsWith("http") ? url : FALLBACK_URL,
    key ?? FALLBACK_KEY
  )
}

export function isSupabaseConfigured() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith("http") === true
}
