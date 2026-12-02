import { useMemo, useState } from 'react'
import { Download, Plus, Tags } from 'lucide-react'
import { btn2Cls, btnCls, Card, inputCls, Seg } from '../components/ui'
import CategoryManager from '../components/CategoryManager'
import TxForm from '../components/TxForm'
import TxRow from '../components/TxRow'
import { toYm } from '../lib/date'
import { SOURCES, type Tx, type TxType } from '../lib/models'
import { formatDateTime } from '../lib/format'
import { useData, useMoney } from '../store/data'

export default function TransactionsPage() {
  const { tx, catById, delTx } = useData(), money = useMoney()
  const [ym, setYm] = useState(toYm(new Date()))
  const [type, setType] = useState<'all' | TxType>('all'), [q, setQ] = useState('')
  const [form, setForm] = useState<{ t?: Tx } | null>(null), [cm, setCm] = useState(false)

  const list = useMemo(() => tx.filter(t => {
    if (ym && toYm(new Date(t.occurredAt)) !== ym) return false
    if (type !== 'all' && t.type !== type) return false
    const text = ((t.note ?? '') + ' ' + (t.categoryId ? catById.get(t.categoryId)?.name ?? '' : '')).toLowerCase()
    return !q || text.includes(q.toLowerCase())
  }).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)), [tx, ym, type, q, catById])
  function exportCsv() {
    const rows = [['Ngày giờ', 'Loại', 'Danh mục', 'Số tiền', 'Nguồn', 'Ghi chú'], ...list.map(t => [formatDateTime(t.occurredAt),
      t.type === 'income' ? 'Thu' : 'Chi', t.categoryId ? catById.get(t.categoryId)?.name ?? '' : '', String(t.amount), SOURCES[t.source], t.note ?? ''])]
    const csv = '\ufeff' + rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `giao-dich-${ym || 'tat-ca'}.csv`; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const inc = list.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const exp = list.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold">Giao dịch</h1>
        <div className="flex gap-2">
          <button aria-label="Xuất CSV" className={btn2Cls + ' !p-2'} onClick={exportCsv}><Download size={18} /></button>
          <button className={btn2Cls + ' flex items-center gap-1 !py-2'} onClick={() => setCm(true)}><Tags size={16} />Danh mục</button>
          <button className={btnCls + ' flex items-center gap-1 !py-2'} onClick={() => setForm({})}><Plus size={16} />Thêm</button>
        </div>
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <input type="month" aria-label="Chọn tháng" className={inputCls + ' !w-auto'} value={ym} onChange={e => setYm(e.target.value)} />
          <Seg<'all' | TxType> value={type} onChange={setType} options={[['all', 'Tất cả'], ['income', 'Thu'], ['expense', 'Chi']]} />
          <input className={inputCls + ' min-w-[10rem] flex-1'} placeholder="Tìm theo ghi chú hoặc danh mục" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div className="mt-3 text-sm text-mute">{list.length} giao dịch · Thu <b className="text-income">{money(inc)}</b> · Chi <b className="text-expense">{money(exp)}</b></div>
      </Card>
      <Card>
        {list.length === 0 ? <p className="py-6 text-center text-mute">Không có giao dịch nào khớp bộ lọc.</p> :
          <ul>{list.map(t => <TxRow key={t.id} t={t} onEdit={t => setForm({ t })} onDelete={t => confirm('Xóa giao dịch này?') && delTx(t.id)} />)}</ul>}
      </Card>
      {form && <TxForm initial={form.t} onClose={() => setForm(null)} />}
      {cm && <CategoryManager onClose={() => setCm(false)} />}
    </div>
  )
}
