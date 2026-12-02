export const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const toYm = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
export const sameDay = (a: Date, b: Date) => dayKey(a) === dayKey(b)
export const sameMonth = (a: Date, b: Date) => toYm(a) === toYm(b)
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
export const toLocalInput = (d: Date) => `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
export const parseDay = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy']
export function fmtShort(n: number) {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'tr'
  if (n >= 1e3) return Math.round(n / 1e3) + 'k'
  return String(n)
}
