// Chế độ demo: giả lập Auth bằng LocalStorage (mật khẩu băm SHA-256 + salt).
// Chỉ dùng để chạy thử. Bản thật dùng Supabase Auth.
import type { AuthApi, Profile, Settings } from '../types'
import { DEFAULT_SETTINGS } from '../types'

type Rec = { profile: Profile; salt: string; hash: string }
const USERS = 'sct_users', SESSION = 'sct_session'
const read = (): Rec[] => (JSON.parse(localStorage.getItem(USERS) || '[]') as Rec[]).map(r =>
  ({ ...r, profile: { ...r.profile, settings: { ...DEFAULT_SETTINGS, ...r.profile.settings } } }))
const write = (r: Rec[]) => localStorage.setItem(USERS, JSON.stringify(r))

async function hash(pw: string, salt: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pw))
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
}
async function create(email: string, pw: string, name: string) {
  const salt = crypto.randomUUID()
  const profile: Profile = { id: crypto.randomUUID(), email: email.toLowerCase(), displayName: name,
    createdAt: new Date().toISOString(), settings: { ...DEFAULT_SETTINGS } }
  write([...read(), { profile, salt, hash: await hash(pw, salt) }])
  return profile
}
async function seed() { if (!read().length) await create('demo@example.com', 'Demo@123', 'Người dùng demo') }
function mutate(fn: (r: Rec) => void): Profile {
  const id = localStorage.getItem(SESSION), all = read(), rec = all.find(r => r.profile.id === id)
  if (!rec) throw new Error('Phiên đăng nhập đã hết hạn.')
  fn(rec); write(all); return rec.profile
}

export const localAdapter: AuthApi = {
  mode: 'local',
  async getSession() {
    await seed()
    const id = localStorage.getItem(SESSION)
    return read().find(r => r.profile.id === id)?.profile ?? null
  },
  async signUp(email, pw, name) {
    await seed()
    if (read().some(r => r.profile.email === email.toLowerCase())) throw new Error('Email này đã được đăng ký.')
    const p = await create(email, pw, name); localStorage.setItem(SESSION, p.id); return p
  },
  async signIn(email, pw) {
    await seed()
    const rec = read().find(r => r.profile.email === email.toLowerCase())
    if (!rec || rec.hash !== await hash(pw, rec.salt)) throw new Error('Email hoặc mật khẩu không đúng.')
    localStorage.setItem(SESSION, rec.profile.id); return rec.profile
  },
  async signOut() { localStorage.removeItem(SESSION) },
  async resetPassword() { /* demo: không gửi email thật */ },
  async changePassword(pw) {
    const salt = crypto.randomUUID(), h = await hash(pw, salt)
    mutate(r => { r.salt = salt; r.hash = h })
  },
  async updateProfile(p) { return mutate(r => Object.assign(r.profile, p)) },
  async updateSettings(s: Partial<Settings>) { return mutate(r => Object.assign(r.profile.settings, s)) },
}
