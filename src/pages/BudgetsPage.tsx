import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { btnCls, Card, Field, inputCls } from '../components/ui'
import { Modal, MoneyInput, Progress } from '../components/ui2'
import { sameMonth } from '../lib/date'
import type { Budget, Target } from '../lib/models'
import { useData, useMoney } from '../store/data'

function TargetModal({ period, onClose }: { period: Target['period']; onClose: () => void }) {
  const { targets, saveTarget, toast } = useData()
  const cur = targets.find(t => t.period === period)
  const [v, setV] = useState(cur?.targetAmount ?? 0)
  return (
    <Modal title={`Mục tiêu thu nhập ${period === 'month' ? 'tháng' : 'năm'}`} onClose={onClose}>
      <Field label="Số tiền mục tiêu"><MoneyInput big value={v} onChange={setV} /></Field>
      <button className={btnCls + ' mt-2 w-full'} disabled={!v}
        onClick={async () => { await saveTarget({ id: cur?.id ?? crypto.randomUUID(), period, targetAmount: v }); toast('Đã lưu mục tiêu thu nhập.'); onClose() }}>Lưu</button>
    </Modal>
  )
}

function BudgetModal({ budget, onClose }: { budget?: Budget; onClose: () => void }) {
  const { cats, budgets, saveBudget, toast } = useData()
  const [cid, setCid] = useState(budget?.categoryId ?? ''), [v, setV] = useState(budget?.limitAmount ?? 0)
  const taken = new Set(budgets.filter(b => b.id !== budget?.id).map(b => b.categoryId ?? ''))
  async function submit() {
    const same = budgets.find(b => (b.categoryId ?? '') === cid)
    await saveBudget({ id: budget?.id ?? same?.id ?? crypto.randomUUID(), categoryId: cid || null, limitAmount: v })
    toast('Đã lưu hạn mức.'); onClose()
  }
  return (
    <Modal title={budget ? 'Sửa hạn mức chi' : 'Thêm hạn mức chi'} onClose={onClose}>
      <Field label="Áp dụng cho">
        <select className={inputCls} value={cid} onChange={e => setCid(e.target.value)}>
          {!taken.has('') && <option value="">Tổng chi tiêu tháng</option>}
          {cats.filter(c => c.type === 'expense' && !taken.has(c.id)).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></Field>
      <Field label="Hạn mức mỗi tháng"><MoneyInput big value={v} onChange={setV} /></Field>
      <button className={btnCls + ' mt-2 w-full'} disabled={!v} onClick={submit}>Lưu hạn mức</button>
    </Modal>
  )
}

export default function BudgetsPage() {
  const { tx, budgets, targets, catById, delBudget } = useData(), money = useMoney()
  const [tm, setTm] = useState<Target['period'] | null>(null)
  const [bm, setBm] = useState<Budget | 'new' | null>(null)
  const now = new Date()
  const inMonth = tx.filter(t => sameMonth(new Date(t.occurredAt), now))
  const inYear = tx.filter(t => new Date(t.occurredAt).getFullYear() === now.getFullYear())
  const sum = (l: typeof tx, type: string, cid?: string | null) =>
    l.filter(t => t.type === type && (cid === undefined || cid === null || t.categoryId === cid)).reduce((s, t) => s + t.amount, 0)

  return (
    <div className="grid gap-4">
      <h1 className="text-xl font-extrabold">Hạn mức chi và mục tiêu thu</h1>

      <div className="grid gap-4 md:grid-cols-2">
        {(['month', 'year'] as const).map(p => {
          const t = targets.find(x => x.period === p), got = sum(p === 'month' ? inMonth : inYear, 'income')
          const pct = t ? got / t.targetAmount * 100 : 0
          return (
            <Card key={p}>
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Thu nhập {p === 'month' ? `tháng ${now.getMonth() + 1}` : `năm ${now.getFullYear()}`}</h2>
                <button aria-label="Đặt mục tiêu thu nhập" className="p-1 text-mute hover:text-ink" onClick={() => setTm(p)}><Pencil size={16} /></button>
              </div>
              {t ? <>
                <div className="my-3"><Progress kind="goal" pct={pct} /></div>
                <div className="flex justify-between text-sm"><span className="font-bold tabular-nums">{money(got)}</span>
                  <span className="text-mute">{Math.round(pct)}% của {money(t.targetAmount)}</span></div></>
              : <button className="mt-3 text-accent" onClick={() => setTm(p)}>Đặt mục tiêu thu nhập</button>}
            </Card>)
        })}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Hạn mức chi tháng {now.getMonth() + 1}</h2>
        <button className={btnCls + ' flex items-center gap-1 !py-2'} onClick={() => setBm('new')}><Plus size={16} />Thêm hạn mức</button>
      </div>
      {budgets.length === 0 && <Card><p className="py-6 text-center text-mute">Chưa có hạn mức nào. Thêm hạn mức để được cảnh báo khi chi gần hết.</p></Card>}
      <div className="grid gap-4 md:grid-cols-2">
        {[...budgets].sort((a, b) => (a.categoryId ? 1 : 0) - (b.categoryId ? 1 : 0)).map(b => {
          const sp = b.categoryId === null ? sum(inMonth, 'expense') : sum(inMonth, 'expense', b.categoryId)
          const pct = sp / b.limitAmount * 100, left = b.limitAmount - sp
          return (
            <Card key={b.id}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold">{b.categoryId ? catById.get(b.categoryId)?.name ?? 'Danh mục' : 'Tổng chi tiêu'}</h3>
                <div className="flex">
                  <button aria-label="Sửa hạn mức" className="p-2 text-mute hover:text-ink" onClick={() => setBm(b)}><Pencil size={16} /></button>
                  <button aria-label="Xóa hạn mức" className="p-2 text-mute hover:text-expense" onClick={() => confirm('Xóa hạn mức này?') && delBudget(b.id)}><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="my-2"><Progress pct={pct} /></div>
              <div className="flex justify-between text-sm"><span className="tabular-nums">{money(sp)} / {money(b.limitAmount)}</span>
                <span className={pct >= 100 ? 'font-bold text-expense' : 'text-mute'}>{Math.round(pct)}%</span></div>
              <p className={`mt-1 text-sm ${left < 0 ? 'text-expense' : 'text-mute'}`}>{left < 0 ? `Vượt ${money(-left)}` : `Còn ${money(left)}`}</p>
            </Card>)
        })}
      </div>
      {tm && <TargetModal period={tm} onClose={() => setTm(null)} />}
      {bm && <BudgetModal budget={bm === 'new' ? undefined : bm} onClose={() => setBm(null)} />}
    </div>
  )
}
