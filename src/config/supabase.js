import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

export function hasSupabase() {
  return supabaseUrl.length > 0 && supabaseAnonKey.length > 0
}

export const supabase = hasSupabase()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null
