export interface Settings {
  themeMode: 'light' | 'dark' | 'system'
  accent: string
  density: 'compact' | 'comfortable'
  radius: number
  currency: 'VND' | 'USD'
  dailyReminder: boolean
  reminderTime: string
}
export interface Profile {
  id: string; email: string; displayName: string; avatarUrl?: string
  createdAt: string; settings: Settings
}
export const DEFAULT_SETTINGS: Settings =
  { themeMode: 'system', accent: 'blue', density: 'comfortable', radius: 12, currency: 'VND', dailyReminder: false, reminderTime: '21:00' }

export interface AuthApi {
  mode: 'local' | 'supabase'
  getSession(): Promise<Profile | null>
  signUp(email: string, pw: string, name: string): Promise<Profile>
  signIn(email: string, pw: string): Promise<Profile>
  signOut(): Promise<void>
  resetPassword(email: string): Promise<void>
  changePassword(pw: string): Promise<void>
  updateProfile(p: { displayName?: string; avatarUrl?: string }): Promise<Profile>
  updateSettings(s: Partial<Settings>): Promise<Profile>
}
