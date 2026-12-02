import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { btn2Cls, btnCls, inputCls, Seg } from './ui'
import { Modal } from './ui2'
import { CatIcon, ICONS } from '../lib/icons'
import type { Category, TxType } from '../lib/models'
import { useData } from '../store/data'

export default function CategoryManager({ onClose }: { onClose: () => void }) {
  const { cats, saveCat, delCat } = useData()
  const [type, setType] = useState<TxType>('expense')
  const [edit, setEdit] = useState<Category | null>(null)
  const [name, setName] = useState(''), [icon, setIcon] = useState('tag')
  const reset = () => { setEdit(null); setName(''); setIcon('tag') }
  async function save() {
    const n = name.trim(); if (!n) return
    await saveCat({ id: edit?.id ?? crypto.randomUUID(), name: n, type: edit?.type ?? type, icon, isDefault: edit?.isDefault ?? false })
    reset()
  }
  return (
    <Modal title="Quản lý danh mục" onClose={onClose}>
      <Seg<TxType> value={type} onChange={t => { setType(t); reset() }} options={[['expense', 'Chi tiêu'], ['income', 'Thu nhập']]} />
      <ul className="my-3">
        {cats.filter(c => c.type === type).map(c => (
          <li key={c.id} className="flex items-center gap-3 border-t border-line py-2 first:border-0">
            <span className="grid h-9 w-9 place-items-center rounded-app bg-bg"><CatIcon name={c.icon} /></span>
            <span className="flex-1">{c.name}</span>
            <button aria-label={`Sửa ${c.name}`} className="p-2 text-mute hover:text-ink" onClick={() => { setEdit(c); setName(c.name); setIcon(c.icon) }}><Pencil size={16} /></button>
            <button aria-label={`Xóa ${c.name}`} className="p-2 text-mute hover:text-expense"
              onClick={() => confirm(`Xóa danh mục "${c.name}"? Giao dịch cũ sẽ hiện là "Chưa phân loại".`) && delCat(c.id)}><Trash2 size={16} /></button>
          </li>))}
      </ul>
      <div className="rounded-app border border-line p-3">
        <div className="mb-2 text-sm font-medium">{edit ? 'Sửa danh mục' : 'Thêm danh mục mới'}</div>
        <input className={inputCls} placeholder="Tên danh mục" value={name} maxLength={30} onChange={e => setName(e.target.value)} />
        <div className="my-3 grid grid-cols-6 gap-2">
          {Object.keys(ICONS).map(k => (
            <button key={k} type="button" aria-label={k} aria-pressed={k === icon} onClick={() => setIcon(k)}
              className={`grid h-9 place-items-center rounded-app border ${k === icon ? 'border-accent bg-accent/10 text-accent' : 'border-line text-mute'}`}><CatIcon name={k} /></button>))}
        </div>
        <div className="flex gap-2">
          <button className={btnCls} onClick={save} disabled={!name.trim()}>{edit ? 'Lưu' : 'Thêm'}</button>
          {edit && <button className={btn2Cls} onClick={reset}>Hủy</button>}
        </div>
      </div>
    </Modal>
  )
}
