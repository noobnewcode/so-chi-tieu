import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { btn2Cls, btnCls, Card, Field, inputCls } from '../components/ui'
import { Modal, MoneyInput, Progress } from '../components/ui2'
import { parseDay } from '../lib/date'
import { formatDate } from '../lib/format'
import type { Goal } from '../lib/models'
import { useData, useMoney } from '../store/data'

function GoalForm({ goal, onClose }: { goal?: Goal; onClose: () => void }) {
  const { saveGoal, toast } = useData()
  const [name, setName] = useState(goal?.name ?? ''), [target, setTarget] = useState(goal?.targetAmount ?? 0)
  const [cur, setCur] = useState(goal?.currentAmount ?? 0), [dl, setDl] = useState(goal?.deadline ?? ''), [err, setErr] = useState('')
  async function submit() {
    if (!name.trim()) return setErr('Nhập tên mục tiêu.')
    if (!target) return setErr('Nhập số tiền mục tiêu.')
    await saveGoal({ id: goal?.id ?? crypto.randomUUID(), name: name.trim(), targetAmount: target, currentAmount: cur,
      deadline: dl || null, completedAt: cur >= target ? goal?.completedAt ?? new Date().toISOString() : null })
    toast(goal ? 'Đã cập nhật mục tiêu.' : 'Đã tạo mục tiêu.'); onClose()
  }
  return (
    <Modal title={goal ? 'Sửa mục tiêu' : 'Tạo mục tiêu tiết kiệm'} onClose={onClose}>
      <Field label="Tên mục tiêu"><input className={inputCls} value={name} maxLength={40} onChange={e => setName(e.target.value)} placeholder="Ví dụ: Du lịch Đà Lạt" /></Field>
      <Field label="Số tiền mục tiêu"><MoneyInput value={target} onChange={setTarget} /></Field>
      <Field label="Số tiền hiện có"><MoneyInput value={cur} onChange={setCur} /></Field>
      <Field label="Hạn hoàn thành"><input type="date" className={inputCls} value={dl ?? ''} onChange={e => setDl(e.target.value)} /></Field>
      <p role="alert" className="min-h-[1.25rem] text-sm text-expense">{err}</p>
      <button className={btnCls + ' w-full'} onClick={submit}>Lưu mục tiêu</button>
    </Modal>
  )
}

function MoveModal({ goal, dir, onClose }: { goal: Goal; dir: 1 | -1; onClose: () => void }) {
  const { goalMove, toast } = useData(), money = useMoney()
  const [amt, setAmt] = useState(0), [err, setErr] = useState('')
  async function submit() {
    if (!amt) return setErr('Nhập số tiền lớn hơn 0.')
    if (dir < 0 && amt > goal.currentAmount) return setErr(`Chỉ rút được tối đa ${money(goal.currentAmount)}.`)
    await goalMove(goal, dir * amt); toast(dir > 0 ? 'Đã nạp tiền vào mục tiêu.' : 'Đã rút tiền khỏi mục tiêu.'); onClose()
  }
  return (
    <Modal title={`${dir > 0 ? 'Nạp tiền vào' : 'Rút tiền từ'} "${goal.name}"`} onClose={onClose}>
      <Field label="Số tiền"><MoneyInput big value={amt} onChange={setAmt} /></Field>
      <p role="alert" className="min-h-[1.25rem] text-sm text-expense">{err}</p>
      <button className={btnCls + ' w-full'} onClick={submit}>{dir > 0 ? 'Nạp tiền' : 'Rút tiền'}</button>
    </Modal>
  )
}

export default function GoalsPage() {
  const { goals, delGoal } = useData(), money = useMoney()
  const [form, setForm] = useState<Goal | 'new' | null>(null)
  const [move, setMove] = useState<{ g: Goal; dir: 1 | -1 } | null>(null)

  function hint(g: Goal) {
    if (g.currentAmount >= g.targetAmount) return 'Đã đạt mục tiêu 🎉'
    if (!g.deadline) return null
    const ms = parseDay(g.deadline).getTime() - Date.now()
    if (ms <= 0) return 'Đã quá hạn hoàn thành'
    const months = Math.max(1, Math.ceil(ms / (30.44 * 864e5)))
    return `Cần tiết kiệm ${money(Math.ceil((g.targetAmount - g.currentAmount) / months))} mỗi tháng để kịp hạn`
  }
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Mục tiêu tiết kiệm</h1>
        <button className={btnCls + ' flex items-center gap-1 !py-2'} onClick={() => setForm('new')}><Plus size={16} />Tạo mục tiêu</button>
      </div>
      {goals.length === 0 && <Card><p className="py-6 text-center text-mute">Chưa có mục tiêu nào. Tạo mục tiêu đầu tiên để theo dõi tiến độ.</p></Card>}
      <div className="grid gap-4 md:grid-cols-2">
        {goals.map(g => {
          const pct = g.targetAmount ? g.currentAmount / g.targetAmount * 100 : 0, h = hint(g)
          return (
            <Card key={g.id}>
              <div className="flex items-start justify-between gap-2">
                <div><div className="text-lg font-bold">{g.name}</div>
                  {g.deadline && <div className="text-sm text-mute">Hạn: {formatDate(parseDay(g.deadline))}</div>}</div>
                <div className="flex">
                  <button aria-label="Sửa mục tiêu" className="p-2 text-mute hover:text-ink" onClick={() => setForm(g)}><Pencil size={16} /></button>
                  <button aria-label="Xóa mục tiêu" className="p-2 text-mute hover:text-expense" onClick={() => confirm(`Xóa mục tiêu "${g.name}"?`) && delGoal(g.id)}><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="my-3"><Progress kind="goal" pct={pct} /></div>
              <div className="flex justify-between text-sm"><span className="font-bold tabular-nums">{money(g.currentAmount)}</span>
                <span className="text-mute">{Math.round(pct)}% của {money(g.targetAmount)}</span></div>
              {h && <p className="mt-2 text-sm text-mute">{h}</p>}
              <div className="mt-4 flex gap-2">
                <button className={btnCls + ' flex-1 !py-2'} onClick={() => setMove({ g, dir: 1 })}>Nạp tiền</button>
                <button className={btn2Cls + ' flex-1 !py-2'} onClick={() => setMove({ g, dir: -1 })}>Rút tiền</button>
              </div>
            </Card>)
        })}
      </div>
      {form && <GoalForm goal={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
      {move && <MoveModal goal={move.g} dir={move.dir} onClose={() => setMove(null)} />}
    </div>
  )
}
