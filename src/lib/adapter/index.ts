import { localAdapter } from './localAdapter'
import { supabaseAdapter } from './supabaseAdapter'
export const api = import.meta.env.VITE_SUPABASE_URL ? supabaseAdapter : localAdapter
