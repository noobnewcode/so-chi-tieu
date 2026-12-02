import { useMemo, useState } from 'react'
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, inputCls, Seg } from '../components/ui'
import TxRow from '../components/TxRow'
import { fmtShort, toYm } from '../lib/date'
import { useData, useMoney } from '../store/data'

const PALETTE = ['#2563eb', '#0d9488', '#7c3aed', '#db7093', '#ea580c', '#ca8a04', '#0891b2', '#65a30d', '#dc2626']
const tipStyle = { background: 'rgb(var(--card))', border: '1px solid rgb(var(--line))', borderRadius: 12 }
const tick = { fill: 'rgb(var(--mute))', fontSize: 12 }

export default function ReportsPage() {
  const { tx, catById } = useData(), money = useMoney()
  const now = new Date()
  const [mode, setMode] = useState<'month' | 'year'>('month')
  const [ym, setYm] = useState(toYm(now)), [year, setYear] = useState(now.getFullYear())
  const [sel, setSel] = useState<string | null>(null)

  const list = useMemo(() => tx.filter(t => {
    const d = new Date(t.occurredAt)
    return mode === 'month' ? toYm(d) === ym : d.getFullYear() === year
  }), [tx, mode, ym, year])
  const inc = list.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const exp = list.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const saved = inc - exp, rate = inc ? Math.round(saved / inc * 100) : 0

  const byCat = useMemo(() => {
    const m = new Map<string, number>()
    list.filter(t => t.type === 'expense').forEach(t => { const k = t.categoryId ?? 'none'; m.set(k, (m.get(k) ?? 0) + t.amount) })
    return [...m].map(([id, value]) => ({ id, value, name: id === 'none' ? 'Chưa phân loại' : catById.get(id)?.name ?? 'Khác' }))
      .sort((a, b) => b.value - a.value)
  }, [list, catById])

  const series = useMemo(() => {
    const [y, m] = ym.split('-').map(Number)
    const n = mode === 'month' ? new Date(y, m, 0).getDate() : 12
    const arr = Array.from({ length: n }, (_, i) => ({ label: mode === 'year' ? 'T' + (i + 1) : String(i + 1), Thu: 0, Chi: 0 }))
    list.forEach(t => {
      const d = new Date(t.occurredAt), i = mode === 'month' ? d.getDate() - 1 : d.getMonth()
      if (t.type === 'income') arr[i].Thu += t.amount; else arr[i].Chi += t.amount
    })
    return arr
  }, [list, mode, ym])

  const top = list.filter(t => t.type === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 5)
  const selList = sel ? list.filter(t => t.type === 'expense' && (t.categoryId ?? 'none') === sel)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)) : []
  const stat = (label: string, v: string, cls = '') => (
    <Card><div className="text-sm text-mute">{label}</div><div className={`mt-1 text-xl font-extrabold tabular-nums ${cls}`}>{v}</div></Card>)

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold">Báo cáo</h1>
        <div className="flex items-center gap-3">
          <Seg<'month' | 'year'> value={mode} onChange={m => { setMode(m); setSel(null) }} options={[['month', 'Theo tháng'], ['year', 'Theo năm']]} />
          {mode === 'month'
            ? <input type="month" aria-label="Chọn tháng" className={inputCls + ' !w-auto'} value={ym} onChange={e => { setYm(e.target.value); setSel(null) }} />
            : <select aria-label="Chọn năm" className={inputCls + ' !w-auto'} value={year} onChange={e => { setYear(+e.target.value); setSel(null) }}>
                {Array.from({ length: 6 }, (_, i) => now.getFullYear() - i).map(y => <option key={y}>{y}</option>)}</select>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stat('Tổng thu', money(inc), 'text-income')}{stat('Tổng chi', money(exp), 'text-expense')}
        {stat('Tiết kiệm được', (saved < 0 ? '−' : '') + money(Math.abs(saved)), saved < 0 ? 'text-expense' : '')}
        {stat('Tỷ lệ tiết kiệm', rate + '%')}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-bold">Chi tiêu theo danh mục</h2>
          {byCat.length === 0 ? <p className="py-10 text-center text-mute">Chưa có khoản chi nào trong kỳ này.</p> : <>
            <div className="h-56"><ResponsiveContainer>
              <PieChart>
                <Pie data={byCat} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} stroke="none"
                  onClick={(d: any) => setSel(d.id ?? d.payload?.id)}>
                  {byCat.map((e, i) => <Cell key={e.id} fill={PALETTE[i % PALETTE.length]} opacity={sel && sel !== e.id ? 0.35 : 1} style={{ cursor: 'pointer' }} />)}
                </Pie>
                <Tooltip contentStyle={tipStyle} formatter={(v: any) => money(Number(v))} />
              </PieChart></ResponsiveContainer></div>
            <ul className="mt-2">
              {byCat.map((e, i) => (
                <li key={e.id}><button onClick={() => setSel(sel === e.id ? null : e.id)} aria-pressed={sel === e.id}
                  className={`flex w-full items-center gap-2 rounded-app px-2 py-2 text-left ${sel === e.id ? 'bg-bg' : 'hover:bg-bg'}`}>
                  <span className="h-3 w-3 flex-none rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                  <span className="flex-1 truncate">{e.name}</span>
                  <span className="text-sm text-mute">{Math.round(e.value / exp * 100)}%</span>
                  <span className="w-28 text-right font-medium tabular-nums">{money(e.value)}</span>
                </button></li>))}
            </ul></>}
        </Card>

        <Card>
          <h2 className="mb-2 font-bold">{mode === 'month' ? 'Thu và chi theo ngày' : 'Thu và chi theo tháng'}</h2>
          <div className="h-72"><ResponsiveContainer>
            <BarChart data={series} margin={{ left: -10 }}>
              <XAxis dataKey="label" tick={tick} interval={mode === 'month' ? 4 : 0} axisLine={false} tickLine={false} />
              <YAxis tick={tick} tickFormatter={v => fmtShort(v)} width={52} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tipStyle} formatter={(v: any) => money(Number(v))} cursor={{ fill: 'rgb(var(--bg))' }} />
              <Legend />
              <Bar dataKey="Thu" fill="rgb(var(--income))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Chi" fill="rgb(var(--expense))" radius={[4, 4, 0, 0]} />
            </BarChart></ResponsiveContainer></div>
        </Card>
      </div>

      {sel && <Card>
        <div className="mb-1 flex items-center justify-between"><h2 className="font-bold">Giao dịch: {byCat.find(c => c.id === sel)?.name}</h2>
          <button className="text-sm text-accent" onClick={() => setSel(null)}>Bỏ chọn</button></div>
        <ul>{selList.map(t => <TxRow key={t.id} t={t} />)}</ul></Card>}

      <Card>
        <h2 className="mb-1 font-bold">5 khoản chi lớn nhất</h2>
        {top.length === 0 ? <p className="py-4 text-mute">Chưa có dữ liệu.</p> : <ul>{top.map(t => <TxRow key={t.id} t={t} />)}</ul>}
      </Card>
    </div>
  )
}
