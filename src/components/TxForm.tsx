import { useState } from 'react'
import { btnCls, inputCls, Field, Seg } from './ui'
import { MoneyInput, Modal } from './ui2'
import { CatIcon } from '../lib/icons'
import { SOURCES, type Source, type Tx, type TxType } from '../lib/models'
import { formatDateTime } from '../lib/format'
import { toLocalInput } from '../lib/date'
import { useData } from '../store/data'

export default function TxForm({ initial, when, onClose }: { initial?: Tx; when?: Date; onClose: () => void }) {
  const { cats, saveTx, toast } = useData()
  const [type, setType] = useState<TxType>(initial?.type ?? 'expense')
  const [amount, setAmount] = useState(initial?.amount ?? 0)
  const [cid, setCid] = useState(initial?.categoryId ?? '')
  const [at, setAt] = useState(toLocalInput(initial ? new Date(initial.occurredAt) : when ?? new Date()))
  const [source, setSource] = useState<Source>(initial?.source ?? 'cash')
  const [note, setNote] = useState(initial?.note ?? ''), [err, setErr] = useState('')
  const list = cats.filter(c => c.type === type)
  const catId = list.some(c => c.id === cid) ? cid : list[0]?.id ?? ''

  async function submit() {
    if (!amount) return setErr('Nhập số tiền lớn hơn 0.')
    if (!at) return setErr('Chọn ngày và giờ.')
    await saveTx({ id: initial?.id ?? crypto.randomUUID(), type, amount, occurredAt: new Date(at).toISOString(),
      categoryId: catId || null, source, note: note.trim() })
    toast(initial ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch.'); onClose()
  }
  return (
    <Modal title={initial ? 'Sửa giao dịch' : 'Thêm giao dịch'} onClose={onClose}>
      <Seg<TxType> value={type} onChange={setType} options={[['expense', 'Chi tiêu'], ['income', 'Thu nhập']]} />
      <div className="mt-3"><Field label="Số tiền"><MoneyInput big value={amount} onChange={setAmount} /></Field></div>
      <div className="mb-1 text-sm text-mute">Danh mục</div>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {list.map(c => (
          <button key={c.id} type="button" aria-pressed={c.id === catId} onClick={() => setCid(c.id)}
            className={`flex flex-col items-center gap-1 rounded-app border p-2 text-xs ${c.id === catId ? 'border-accent bg-accent/10 text-accent' : 'border-line text-mute'}`}>
            <CatIcon name={c.icon} />{c.name}</button>
        ))}
      </div>
      <Field label="Ngày giờ"><input type="datetime-local" className={inputCls} value={at} onChange={e => setAt(e.target.value)} />
        {at && <span className="mt-1 block text-sm text-mute">{formatDateTime(at)}</span>}</Field>
      <div className="mb-1 text-sm text-mute">Nguồn tiền</div>
      <div className="mb-3"><Seg<Source> value={source} onChange={setSource}
        options={(Object.keys(SOURCES) as Source[]).map(k => [k, SOURCES[k]] as [Source, string])} /></div>
      <Field label="Ghi chú"><input className={inputCls} value={note ?? ''} maxLength={80} onChange={e => setNote(e.target.value)} /></Field>
      <p role="alert" className="min-h-[1.25rem] text-sm text-expense">{err}</p>
      <button className={btnCls + ' mt-1 w-full'} onClick={submit}>Lưu giao dịch</button>
    </Modal>
  )
}
