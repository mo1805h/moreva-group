import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL || 'https://udqgegdhlwpzelfihqzu.supabase.co'
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_jImKR8lKEVwijpi-riwH8w_63sQbzIX'

export const supabase = createClient(url, key)
export const BUCKET = 'media'
