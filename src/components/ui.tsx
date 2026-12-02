import type { ReactNode } from 'react'
export const inputCls = 'w-full rounded-app border border-line bg-card px-3 py-2.5 text-ink placeholder:text-mute/70'
export const btnCls = 'rounded-app bg-accent text-accent-fg px-4 py-2.5 font-bold hover:opacity-90 disabled:opacity-50'
export const btn2Cls = 'rounded-app border border-line px-4 py-2.5 font-medium hover:bg-bg'

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) =>
  <section className={`bg-card border border-line rounded-app p-[var(--pad)] ${className}`}>{children}</section>

export const Field = ({ label, children }: { label: string; children: ReactNode }) =>
  <label className="block mb-3"><span className="block text-sm text-mute mb-1">{label}</span>{children}</label>

export function Seg<T extends string>({ value, options, onChange }:
  { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex gap-1 rounded-app bg-bg p-1" role="group">
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}
          className={`rounded-app px-3 py-1.5 text-sm font-medium ${v === value ? 'bg-accent text-accent-fg' : 'text-mute hover:text-ink'}`}>{l}</button>
      ))}
    </div>
  )
}
