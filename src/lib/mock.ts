import type { Budget, Bill, Category, Goal, Target, Tx, TxType } from './models'
import { dayKey } from './date'

const CATS: Omit<Category, 'id'>[] = [
  { name: 'Ăn uống', type: 'expense', icon: 'utensils' }, { name: 'Di chuyển', type: 'expense', icon: 'car' },
  { name: 'Nhà ở', type: 'expense', icon: 'home' }, { name: 'Hóa đơn', type: 'expense', icon: 'zap' },
  { name: 'Mua sắm', type: 'expense', icon: 'bag' }, { name: 'Giải trí', type: 'expense', icon: 'game' },
  { name: 'Sức khỏe', type: 'expense', icon: 'heart' }, { name: 'Giáo dục', type: 'expense', icon: 'edu' },
  { name: 'Khác', type: 'expense', icon: 'tag' },
  { name: 'Lương', type: 'income', icon: 'wallet' }, { name: 'Thưởng', type: 'income', icon: 'gift' },
  { name: 'Đầu tư', type: 'income', icon: 'trend' }, { name: 'Làm thêm', type: 'income', icon: 'work' },
]
export const makeDefaultCats = (): Category[] => CATS.map(c => ({ ...c, id: crypto.randomUUID(), isDefault: true }))

export function makeDemo(cats: Category[]) {
  const cid = (n: string, t: TxType) => cats.find(c => c.name === n && c.type === t)?.id ?? null
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const now = new Date(), tx: Tx[] = []
  const add = (m: number, day: number, h: number, type: TxType, cat: string, amount: number, note: string, source: Tx['source']) => {
    const base = new Date(now.getFullYear(), now.getMonth() - m, 1)
    const maxDay = m === 0 ? now.getDate() : new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate()
    const d = new Date(base.getFullYear(), base.getMonth(), Math.min(day, maxDay), h, Math.floor(rnd() * 60))
    tx.push({ id: crypto.randomUUID(), type, amount, occurredAt: d.toISOString(), categoryId: cid(cat, type), source, note })
  }
  const EXP: [string, number, number, string][] = [
    ['Ăn uống', 40000, 180000, 'Ăn trưa'], ['Ăn uống', 80000, 400000, 'Đi ăn với bạn'], ['Di chuyển', 30000, 150000, 'Đổ xăng'],
    ['Mua sắm', 150000, 900000, 'Mua đồ'], ['Giải trí', 60000, 300000, 'Xem phim'], ['Sức khỏe', 100000, 500000, 'Thuốc, khám bệnh'],
    ['Giáo dục', 200000, 800000, 'Khóa học online'], ['Hóa đơn', 250000, 900000, 'Điện, nước, internet'],
  ]
  for (let m = 0; m < 6; m++) {
    add(m, 5, 9, 'income', 'Lương', 22000000, 'Lương tháng', 'bank')
    if (m % 3 === 1) add(m, 15, 10, 'income', 'Thưởng', 3000000, 'Thưởng dự án', 'bank')
    add(m, 3, 8, 'expense', 'Nhà ở', 5000000, 'Tiền nhà', 'bank')
    for (let k = 0; k < 4; k++) {
      const [c, lo, hi, n] = EXP[Math.floor(rnd() * EXP.length)]
      add(m, 1 + Math.floor(rnd() * 28), 8 + Math.floor(rnd() * 13), 'expense', c,
        Math.round((lo + rnd() * (hi - lo)) / 1000) * 1000, n, rnd() < 0.5 ? 'cash' : 'ewallet')
    }
  }
  const inMonths = (n: number) => dayKey(new Date(now.getFullYear(), now.getMonth() + n, 15))
  const goals: Goal[] = [
    { id: crypto.randomUUID(), name: 'Mua laptop', targetAmount: 25000000, currentAmount: 9500000, deadline: inMonths(6) },
    { id: crypto.randomUUID(), name: 'Quỹ dự phòng', targetAmount: 60000000, currentAmount: 21000000, deadline: inMonths(12) },
  ]
  const budgets: Budget[] = [
    { id: crypto.randomUUID(), categoryId: null, limitAmount: 15000000 },
    { id: crypto.randomUUID(), categoryId: cid('Ăn uống', 'expense'), limitAmount: 4000000 },
    { id: crypto.randomUUID(), categoryId: cid('Mua sắm', 'expense'), limitAmount: 2000000 },
  ]
  const targets: Target[] = [
    { id: crypto.randomUUID(), period: 'month', targetAmount: 25000000 },
    { id: crypto.randomUUID(), period: 'year', targetAmount: 300000000 },
  ]
  const bills: Bill[] = [
    { id: crypto.randomUUID(), name: 'Tiền nhà', amount: 5000000, dueDay: 3, remindDaysBefore: 3 },
    { id: crypto.randomUUID(), name: 'Internet', amount: 250000, dueDay: 15, remindDaysBefore: 2 },
  ]
  return { tx, goals, budgets, targets, bills }
}
