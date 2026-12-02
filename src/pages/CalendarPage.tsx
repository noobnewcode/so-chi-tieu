import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { btnCls, btn2Cls, Card } from '../components/ui'
import TxForm from '../components/TxForm'
import TxRow from '../components/TxRow'
import { dayKey, fmtShort, sameDay, startOfMonth, WEEKDAYS } from '../lib/date'
import { formatDate } from '../lib/format'
import type { Tx } from '../lib/models'
import { useData, useMoney } from '../store/data'

export default function CalendarPage() {
  const { tx, delTx } = useData(), money = useMoney()
  const [month, setMonth] = useState(startOfMonth(new Date()))
  const [sel, setSel] = useState(new Date())
  const [form, setForm] = useState<{ t?: Tx; when?: Date } | null>(null)

  const byDay = useMemo(() => {
    const m = new Map<string, { i: number; e: number; list: Tx[] }>()
    for (const t of tx) {
      const k = dayKey(new Date(t.occurredAt)), x = m.get(k) ?? { i: 0, e: 0, list: [] }
      if (t.type === 'income') x.i += t.amount; else x.e += t.amount
      x.list.push(t); m.set(k, x)
    }
    return m
  }, [tx])

  const offset = (month.getDay() + 6) % 7
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [...Array(offset).fill(null),
    ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))]
  let mi = 0, me = 0
  byDay.forEach((v, k) => { if (k.startsWith(dayKey(month).slice(0, 7))) { mi += v.i; me += v.e } })
  const shift = (d: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + d, 1))
  const day = byDay.get(dayKey(sel))
  const list = [...(day?.list ?? [])].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
  const now = new Date()
  const addAt = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate(), now.getHours(), now.getMinutes())

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button aria-label="Tháng trước" className={btn2Cls + ' !p-2'} onClick={() => shift(-1)}><ChevronLeft size={18} /></button>
          <h1 className="min-w-[8.5rem] text-center text-xl font-extrabold">Tháng {month.getMonth() + 1}/{month.getFullYear()}</h1>
          <button aria-label="Tháng sau" className={btn2Cls + ' !p-2'} onClick={() => shift(1)}><ChevronRight size={18} /></button>
          <button className={btn2Cls + ' !py-2 text-sm'} onClick={() => { setMonth(startOfMonth(new Date())); setSel(new Date()) }}>Hôm nay</button>
        </div>
        <div className="text-sm"><span className="text-income font-bold">+{money(mi)}</span> · <span className="text-expense font-bold">−{money(me)}</span></div>
      </div>

      <Card className="!p-2 md:!p-4">
        <div className="mb-1 grid grid-cols-7 text-center text-xs text-mute">
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(w => <div key={w} className="py-1">{w}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (!d) return <div key={i} />
            const v = byDay.get(dayKey(d)), active = sameDay(d, sel), today = sameDay(d, now)
            return (
              <button key={i} onClick={() => setSel(d)} aria-label={`Ngày ${formatDate(d)}`} aria-pressed={active}
                className={`flex min-h-[62px] flex-col items-center rounded-app border p-1 text-xs md:min-h-[78px] md:text-sm ${active ? 'border-accent bg-accent/10' : 'border-line hover:bg-bg'}`}>
                <span className={today ? 'grid h-6 w-6 place-items-center rounded-full bg-accent font-bold text-accent-fg' : 'font-medium'}>{d.getDate()}</span>
                {v?.i ? <span className="text-income text-[10px] font-bold md:text-xs">{fmtShort(v.i)}</span> : null}
                {v?.e ? <span className="text-expense text-[10px] font-bold md:text-xs">{fmtShort(v.e)}</span> : null}
              </button>
            )
          })}
        </div>
      </Card>

      <Card>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="font-bold">{WEEKDAYS[sel.getDay()]}, {formatDate(sel)}</h2>
          <button className={btnCls + ' flex items-center gap-1 !py-2'} onClick={() => setForm({ when: addAt })}><Plus size={16} />Thêm</button>
        </div>
        {day && <div className="mb-2 text-sm text-mute">Thu {money(day.i)} · Chi {money(day.e)}</div>}
        {list.length === 0 ? <p className="py-4 text-mute">Chưa có giao dịch nào trong ngày này.</p> :
          <ul>{list.map(t => <TxRow key={t.id} t={t} onEdit={t => setForm({ t })}
            onDelete={t => confirm('Xóa giao dịch này?') && delTx(t.id)} />)}</ul>}
      </Card>
      {form && <TxForm initial={form.t} when={form.when} onClose={() => setForm(null)} />}
    </div>
  )
}
