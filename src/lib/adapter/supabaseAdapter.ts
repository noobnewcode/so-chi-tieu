import { createClient } from '@supabase/supabase-js'
import type { AuthApi, Profile, Settings } from '../types'

let client: ReturnType<typeof createClient> | null = null
export const sb = () => (client ??= createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY))
const vi = (m: string) =>
  /invalid login/i.test(m) ? 'Email hoặc mật khẩu không đúng.'
  : /already registered/i.test(m) ? 'Email này đã được đăng ký.'
  : /rate limit/i.test(m) ? 'Thao tác quá nhanh, vui lòng thử lại sau ít phút.' : m
const ok = <T,>(r: { data: T; error: { message: string } | null }) => {
  if (r.error) throw new Error(vi(r.error.message)); return r.data
}
async function load(): Promise<Profile | null> {
  const { data: { session } } = await sb().auth.getSession()
  if (!session) return null
  const d = ok(await sb().from('profiles').select('*').eq('id', session.user.id).single()) as any
  return { id: session.user.id, email: session.user.email!, displayName: d.display_name,
    avatarUrl: d.avatar_url ?? undefined, createdAt: d.created_at,
    settings: { themeMode: d.theme_mode, accent: d.accent, density: d.density, radius: d.radius, currency: d.currency,
      dailyReminder: !!d.daily_reminder_enabled, reminderTime: String(d.daily_reminder_time ?? '21:00').slice(0, 5) } }
}
const uid = async () => (await sb().auth.getSession()).data.session!.user.id

export const supabaseAdapter: AuthApi = {
  mode: 'supabase',
  getSession: load,
  async signUp(email, password, name) {
    const r = await sb().auth.signUp({ email, password, options: { data: { display_name: name } } })
    if (r.error) throw new Error(vi(r.error.message))
    if (!r.data.session) throw new Error('Hãy kiểm tra email để xác nhận tài khoản, sau đó đăng nhập.')
    return (await load())!
  },
  async signIn(email, password) {
    const r = await sb().auth.signInWithPassword({ email, password })
    if (r.error) throw new Error(vi(r.error.message))
    return (await load())!
  },
  async signOut() { await sb().auth.signOut() },
  async resetPassword(email) {
    const r = await sb().auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/dat-lai-mat-khau' })
    if (r.error) throw new Error(vi(r.error.message))
  },
  async changePassword(password) {
    const r = await sb().auth.updateUser({ password })
    if (r.error) throw new Error(vi(r.error.message))
  },
  async updateProfile(p) {
    ok(await sb().from('profiles').update({ display_name: p.displayName, avatar_url: p.avatarUrl }).eq('id', await uid()))
    return (await load())!
  },
  async updateSettings(s: Partial<Settings>) {
    ok(await sb().from('profiles').update({ theme_mode: s.themeMode, accent: s.accent,
      density: s.density, radius: s.radius, currency: s.currency,
      daily_reminder_enabled: s.dailyReminder, daily_reminder_time: s.reminderTime }).eq('id', await uid()))
    return (await load())!
  },
}
