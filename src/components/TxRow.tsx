import { Pencil, Trash2 } from 'lucide-react'
import { CatIcon } from '../lib/icons'
import { SOURCES, type Tx } from '../lib/models'
import { formatDateTime } from '../lib/format'
import { useData, useMoney } from '../store/data'

export default function TxRow({ t, onEdit, onDelete }: { t: Tx; onEdit?: (t: Tx) => void; onDelete?: (t: Tx) => void }) {
  const { catById } = useData(), money = useMoney()
  const c = t.categoryId ? catById.get(t.categoryId) : undefined, inc = t.type === 'income'
  return (
    <li className="flex items-center gap-3 border-t border-line py-3 first:border-0">
      <span className={`grid h-10 w-10 flex-none place-items-center rounded-app ${inc ? 'bg-income/15 text-income' : 'bg-expense/15 text-expense'}`}>
        <CatIcon name={c?.icon ?? 'tag'} /></span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{t.note || c?.name || 'Chưa phân loại'}</div>
        <div className="truncate text-sm text-mute">{c?.name ?? 'Chưa phân loại'} · {formatDateTime(t.occurredAt)} · {SOURCES[t.source]}</div>
      </div>
      <div className={`font-bold tabular-nums ${inc ? 'text-income' : 'text-expense'}`}>{inc ? '+' : '−'}{money(t.amount)}</div>
      {onEdit && <button aria-label="Sửa giao dịch" onClick={() => onEdit(t)} className="p-2 text-mute hover:text-ink"><Pencil size={16} /></button>}
      {onDelete && <button aria-label="Xóa giao dịch" onClick={() => onDelete(t)} className="p-2 text-mute hover:text-expense"><Trash2 size={16} /></button>}
    </li>
  )
}
