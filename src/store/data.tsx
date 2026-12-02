import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from './auth'
import { api } from '../lib/adapter'
import { localRepo, supabaseRepo, type Repo } from '../lib/repo'
import type { Bill, Budget, Category, Goal, GoalEntry, Notif, Target, Tx } from '../lib/models'
import { makeDefaultCats, makeDemo } from '../lib/mock'
import { formatMoney } from '../lib/format'
import { pad, sameDay, sameMonth } from '../lib/date'
import { scheduleReminders } from '../lib/native'

function useTable<T extends { id: string }>(repo: Repo, table: string) {
  const [items, setItems] = useState<T[]>([])
  const save = useCallback(async (row: T) => {
    setItems(p => p.some(x => x.id === row.id) ? p.map(x => x.id === row.id ? row : x) : [...p, row])
    await repo.upsert(table, row)
  }, [repo, table])
  const del = useCallback(async (id: string) => {
    setItems(p => p.filter(x => x.id !== id)); await repo.remove(table, id)
  }, [repo, table])
  return { items, setItems, save, del }
}

interface Data {
  loaded: boolean
  cats: Category[]; tx: Tx[]; goals: Goal[]; budgets: Budget[]; targets: Target[]; bills: Bill[]; notifs: Notif[]
  catById: Map<string, Category>
  saveTx(t: Tx): Promise<void>; delTx(id: string): Promise<void>
  saveCat(c: Category): Promise<void>; delCat(id: string): Promise<void>
  saveGoal(g: Goal): Promise<void>; delGoal(id: string): Promise<void>; goalMove(g: Goal, delta: number): Promise<void>
  saveBudget(b: Budget): Promise<void>; delBudget(id: string): Promise<void>
  saveTarget(t: Target): Promise<void>
  saveBill(b: Bill): Promise<void>; delBill(id: string): Promise<void>
  saveNotif(n: Notif): Promise<void>; markAllRead(): Promise<void>
  seedDemo(): Promise<void>; toast(msg: string): void
}
const DataCtx = createContext<Data>(null!)
export const useData = () => useContext(DataCtx)
export const useMoney = () => {
  const { user } = useAuth(); const c = user!.settings.currency
  return (n: number) => formatMoney(n, c)
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth(); const u = user!
  const repo = useMemo(() => api.mode === 'local' ? localRepo(u.id) : supabaseRepo(u.id), [u.id])
  const cats = useTable<Category>(repo, 'categories'), tx = useTable<Tx>(repo, 'transactions')
  const goals = useTable<Goal>(repo, 'saving_goals'), budgets = useTable<Budget>(repo, 'budgets')
  const targets = useTable<Target>(repo, 'income_targets'), bills = useTable<Bill>(repo, 'recurring_bills')
  const notifs = useTable<Notif>(repo, 'notifications')
  const [loaded, setLoaded] = useState(false), [tick, setTick] = useState(0)
  const [toasts, setToasts] = useState<{ id: string; msg: string }[]>([])
  const keys = useRef(new Set<string>())

  const toast = useCallback((msg: string) => {
    const id = crypto.randomUUID()
    setToasts(t => [...t, { id, msg }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500)
  }, [])

  async function seed(cc: Category[]) {
    const d = makeDemo(cc)
    await Promise.all([
      ...d.tx.map(x => repo.upsert('transactions', x)), ...d.goals.map(x => repo.upsert('saving_goals', x)),
      ...d.budgets.map(x => repo.upsert('budgets', x)), ...d.targets.map(x => repo.upsert('income_targets', x)),
      ...d.bills.map(x => repo.upsert('recurring_bills', x)),
    ])
    tx.setItems(p => [...p, ...d.tx]); goals.setItems(p => [...p, ...d.goals]); budgets.setItems(p => [...p, ...d.budgets])
    targets.setItems(p => [...p, ...d.targets]); bills.setItems(p => [...p, ...d.bills])
  }

  useEffect(() => {
    let off = false
    ;(async () => {
      try {
        const [c, t, g, b, tg, bl, n] = await Promise.all([
          repo.list<Category>('categories'), repo.list<Tx>('transactions'), repo.list<Goal>('saving_goals'),
          repo.list<Budget>('budgets'), repo.list<Target>('income_targets'), repo.list<Bill>('recurring_bills'),
          repo.list<Notif>('notifications')])
        if (off) return
        let cc = c
        if (!cc.length) { cc = makeDefaultCats(); await Promise.all(cc.map(x => repo.upsert('categories', x))) }
        cats.setItems(cc); tx.setItems(t); goals.setItems(g); budgets.setItems(b)
        targets.setItems(tg); bills.setItems(bl); notifs.setItems(n)
        n.forEach(x => x.dedupeKey && keys.current.add(x.dedupeKey))
        const flag = 'sct_seeded_' + u.id
        if (api.mode === 'local' && u.email === 'demo@example.com' && !localStorage.getItem(flag) && !t.length) {
          localStorage.setItem(flag, '1'); await seed(cc)
        }
      } catch (e) { toast('Không tải được dữ liệu: ' + (e as Error).message) }
      if (!off) setLoaded(true)
    })()
    return () => { off = true }
  }, [repo])

  useEffect(() => { const i = setInterval(() => setTick(t => t + 1), 60000); return () => clearInterval(i) }, [])

  const notify = useCallback((kind: string, title: string, body: string, key: string) => {
    if (keys.current.has(key)) return
    keys.current.add(key)
    notifs.save({ id: crypto.randomUUID(), kind, title, body, dedupeKey: key, isRead: false, createdAt: new Date().toISOString() })
    toast(title)
    if ('Notification' in window && Notification.permission === 'granted') {
      // Android bắt buộc gửi qua service worker; máy tính dùng được cả hai
      const fallback = () => { try { new Notification(title, { body }) } catch { /* bỏ qua */ } }
      if (navigator.serviceWorker?.controller)
        navigator.serviceWorker.ready.then(r => r.showNotification(title, { body, icon: '/icon-192.png' })).catch(fallback)
      else fallback()
    }
  }, [notifs.save, toast])

  // Tự sinh thông báo: hạn mức, mục tiêu, khoản định kỳ, nhắc ghi chép hằng ngày
  useEffect(() => {
    if (!loaded) return
    const now = new Date(), ym = `${now.getFullYear()}-${now.getMonth() + 1}`, s = u.settings
    const money = (n: number) => formatMoney(n, s.currency)
    const spent = (cid: string | null) => tx.items.filter(t => t.type === 'expense' && sameMonth(new Date(t.occurredAt), now)
      && (cid === null || t.categoryId === cid)).reduce((a, t) => a + t.amount, 0)
    budgets.items.forEach(b => {
      const sp = spent(b.categoryId), p = sp / b.limitAmount
      const name = b.categoryId ? cats.items.find(c => c.id === b.categoryId)?.name ?? 'danh mục' : 'tổng tháng'
      if (p >= 1) notify('budget_100', `Vượt hạn mức ${name}`, `Đã chi ${money(sp)} / ${money(b.limitAmount)} trong tháng này.`, `b100:${ym}:${b.categoryId}`)
      else if (p >= 0.8) notify('budget_80', `Sắp hết hạn mức ${name}`, `Đã dùng ${Math.round(p * 100)}% hạn mức tháng này.`, `b80:${ym}:${b.categoryId}`)
    })
    goals.items.forEach(g => g.currentAmount >= g.targetAmount &&
      notify('goal_done', `Hoàn thành mục tiêu: ${g.name}`, 'Chúc mừng bạn đã đạt mục tiêu tiết kiệm!', `goal:${g.id}`))
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    bills.items.forEach(b => {
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
      const due = new Date(now.getFullYear(), now.getMonth(), Math.min(b.dueDay, last))
      const diff = Math.round((due.getTime() - today0.getTime()) / 864e5)
      if (diff >= 0 && diff <= b.remindDaysBefore)
        notify('bill_due', `Sắp đến hạn: ${b.name}`, diff === 0 ? 'Hạn thanh toán là hôm nay.' : `Còn ${diff} ngày (ngày ${b.dueDay} hằng tháng).`, `bill:${b.id}:${ym}`)
    })
    if (s.dailyReminder) {
      const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`
      if (hm >= (s.reminderTime || '21:00') && !tx.items.some(t => sameDay(new Date(t.occurredAt), now)))
        notify('daily_reminder', 'Ghi chép chi tiêu hôm nay', 'Hôm nay bạn chưa ghi giao dịch nào.', `daily:${ym}-${now.getDate()}`)
    }
  }, [loaded, tick, tx.items, budgets.items, goals.items, bills.items, u.settings.dailyReminder, u.settings.reminderTime])

  // Trên app iOS/Android: đặt lịch nhắc ở hệ điều hành để vẫn nhắc khi đã đóng app
  useEffect(() => {
    if (!loaded) return
    scheduleReminders({ daily: u.settings.dailyReminder, time: u.settings.reminderTime || '21:00', bills: bills.items }).catch(() => {})
  }, [loaded, u.settings.dailyReminder, u.settings.reminderTime, bills.items])

  const catById = useMemo(() => new Map(cats.items.map(c => [c.id, c])), [cats.items])
  const value: Data = {
    loaded, cats: cats.items, tx: tx.items, goals: goals.items, budgets: budgets.items, targets: targets.items,
    bills: bills.items, notifs: [...notifs.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), catById,
    saveTx: tx.save, delTx: tx.del, saveCat: cats.save,
    delCat: async id => { await cats.del(id); for (const b of budgets.items.filter(b => b.categoryId === id)) await budgets.del(b.id) },
    saveGoal: goals.save, delGoal: goals.del,
    goalMove: async (g, delta) => {
      const cur = Math.max(0, g.currentAmount + delta), done = cur >= g.targetAmount
      await goals.save({ ...g, currentAmount: cur, completedAt: done ? g.completedAt ?? new Date().toISOString() : null })
      const e: GoalEntry = { id: crypto.randomUUID(), goalId: g.id, amount: delta, createdAt: new Date().toISOString() }
      await repo.upsert('goal_entries', e)
    },
    saveBudget: budgets.save, delBudget: budgets.del, saveTarget: targets.save, saveBill: bills.save, delBill: bills.del,
    saveNotif: notifs.save,
    markAllRead: async () => { for (const n of notifs.items.filter(n => !n.isRead)) await notifs.save({ ...n, isRead: true }) },
    seedDemo: async () => { await seed(cats.items); toast('Đã nạp dữ liệu mẫu.') }, toast,
  }
  return (
    <DataCtx.Provider value={value}>
      {loaded ? children : <div className="p-8 text-mute">Đang tải dữ liệu…</div>}
      <div className="fixed right-4 top-16 z-50 grid gap-2 max-md:left-4" aria-live="polite">
        {toasts.map(t => <div key={t.id} className="rounded-app border border-line bg-card px-4 py-3 text-sm font-medium shadow-lg">{t.msg}</div>)}
      </div>
    </DataCtx.Provider>
  )
}
