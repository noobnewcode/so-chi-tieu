import type { Settings } from './types'
const p = (n: number) => String(n).padStart(2, '0')
export function formatMoney(n: number, cur: Settings['currency'] = 'VND') {
  return cur === 'VND' ? new Intl.NumberFormat('vi-VN').format(Math.round(n)) + ' ₫'
    : '$' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n)
}
export function formatDate(d: string | Date) {
  const x = new Date(d); return `${p(x.getDate())}/${p(x.getMonth() + 1)}/${x.getFullYear()}`
}
export function formatDateTime(d: string | Date) {
  const x = new Date(d); return `${formatDate(x)} ${p(x.getHours())}:${p(x.getMinutes())}`
}
