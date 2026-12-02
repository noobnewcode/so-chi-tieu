import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from '../lib/adapter'
import { DEFAULT_SETTINGS, type Profile, type Settings } from '../lib/types'
import { ThemeApplier } from '../theme/ThemeApplier'

interface Ctx {
  user: Profile | null; loading: boolean; mode: 'local' | 'supabase'
  signIn(e: string, p: string): Promise<void>
  signUp(e: string, p: string, n: string): Promise<void>
  signOut(): Promise<void>
  resetPassword(e: string): Promise<void>
  changePassword(p: string): Promise<void>
  updateProfile(p: { displayName?: string; avatarUrl?: string }): Promise<void>
  updateSettings(s: Partial<Settings>): Promise<void>
}
const AuthCtx = createContext<Ctx>(null!)
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => { api.getSession().then(setUser).catch(() => {}).finally(() => setLoading(false)) }, [])

  const value: Ctx = {
    user, loading, mode: api.mode,
    signIn: async (e, p) => setUser(await api.signIn(e, p)),
    signUp: async (e, p, n) => setUser(await api.signUp(e, p, n)),
    signOut: async () => { await api.signOut(); setUser(null) },
    resetPassword: api.resetPassword,
    changePassword: api.changePassword,
    updateProfile: async p => setUser(await api.updateProfile(p)),
    updateSettings: async s => {
      if (!user) return
      setUser({ ...user, settings: { ...user.settings, ...s } }) // cập nhật ngay, lưu sau
      try { setUser(await api.updateSettings(s)) } catch { /* giữ giá trị đã chọn */ }
    },
  }
  return (
    <AuthCtx.Provider value={value}>
      <ThemeApplier settings={user?.settings ?? DEFAULT_SETTINGS} />
      {children}
    </AuthCtx.Provider>
  )
}
