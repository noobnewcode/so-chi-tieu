import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { inputCls } from './ui'

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', h); return () => removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-black/50 md:place-items-center md:p-4"
      onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title}
        className="max-h-[92vh] w-full max-w-md overflow-auto rounded-t-2xl border border-line bg-card p-5 md:rounded-app"
        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button aria-label="Đóng" onClick={onClose} className="p-1 text-mute hover:text-ink"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function MoneyInput({ value, onChange, big }: { value: number; onChange: (n: number) => void; big?: boolean }) {
  return <input inputMode="numeric" placeholder="0" autoComplete="off"
    className={inputCls + (big ? ' text-2xl font-bold' : '')}
    value={value ? new Intl.NumberFormat('vi-VN').format(value) : ''}
    onChange={e => onChange(parseInt(e.target.value.replace(/\D/g, ''), 10) || 0)} />
}

export function Progress({ pct, kind = 'budget' }: { pct: number; kind?: 'budget' | 'goal' }) {
  const c = kind === 'goal' ? 'bg-accent' : pct >= 100 ? 'bg-expense' : pct >= 80 ? 'bg-yellow-500' : 'bg-income'
  return <div className="h-2.5 overflow-hidden rounded-full bg-bg" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
    <div className={`h-full ${c}`} style={{ width: Math.min(100, pct) + '%' }} /></div>
}
