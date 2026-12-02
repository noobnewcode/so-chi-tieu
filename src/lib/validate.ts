export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())
export const pwError = (s: string) =>
  s.length < 8 ? 'Mật khẩu cần ít nhất 8 ký tự.'
  : !/[A-Za-z]/.test(s) || !/\d/.test(s) ? 'Mật khẩu cần có cả chữ và số.' : ''
