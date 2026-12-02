import { useState } from 'react'
import { NavLink, Outlet, Link } from 'react-router-dom'
import { Bell, CalendarDays, Gauge, PieChart, Plus, Receipt, Settings, Target } from 'lucide-react'
import { useAuth } from '../../store/auth'
import { useData } from '../../store/data'
import TxForm from '../TxForm'
import { formatDateTime } from '../../lib/format'

const NAV = [
  { to: '/', label: 'Lịch', Icon: CalendarDays },
  { to: '/giao-dich', label: 'Giao dịch', Icon: Receipt },
  { to: '/bao-cao', label: 'Báo cáo', Icon: PieChart },
  { to: '/muc-tieu', label: 'Mục tiêu', Icon: Target },
  { to: '/han-muc', label: 'Hạn mức', Icon: Gauge },
  { to: '/cai-dat', label: 'Cài đặt', Icon: Settings },
]
const link = (active: boolean) =>
  `flex items-center gap-3 rounded-app px-3 py-2.5 font-medium ${active ? 'bg-accent text-accent-fg' : 'text-mute hover:bg-bg hover:text-ink'}`

export function Avatar({ name, src, size = 36 }: { name: string; src?: string; size?: number }) {
  return src
    ? <img src={src} alt="" width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />
    : <span className="grid place-items-center rounded-full bg-accent text-accent-fg font-bold"
        style={{ width: size, height: size }}>{name.trim().charAt(0).toUpperCase() || '?'}</span>
}

export default function AppShell() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false), [quick, setQuick] = useState(false)
  const { notifs, saveNotif } = useData()
  const unread = notifs.filter(n => !n.isRead).length
  return (
    <div className="min-h-screen md:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-1 border-r border-line bg-card p-4 md:flex">
        <div className="mb-4 px-3 text-xl font-extrabold tracking-tight">Sổ chi tiêu</div>
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => link(isActive)}>
            <Icon size={18} />{label}
          </NavLink>
        ))}
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-3 backdrop-blur"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
        <span className="font-extrabold md:hidden">Sổ chi tiêu</span>
        <span className="hidden md:block" />
        <div className="relative flex items-center gap-3">
          <button aria-label="Thông báo" onClick={() => setOpen(!open)}
            className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-card"><Bell size={20} />
            {unread > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-expense px-1 text-[10px] font-bold text-white">{unread}</span>}</button>
          {open && (
            <div className="absolute right-0 top-12 w-80 max-w-[85vw] rounded-app border border-line bg-card p-3 shadow-lg">
              <div className="mb-2 flex items-center justify-between px-1"><span className="font-bold">Thông báo</span>
                <Link to="/thong-bao" onClick={() => setOpen(false)} className="text-sm text-accent">Xem tất cả</Link></div>
              {notifs.length === 0 && <p className="px-1 py-3 text-sm text-mute">Chưa có thông báo nào.</p>}
              {notifs.slice(0, 5).map(n => (
                <button key={n.id} onClick={() => saveNotif({ ...n, isRead: true })}
                  className="block w-full rounded-app px-2 py-2 text-left hover:bg-bg">
                  <div className={`text-sm ${n.isRead ? 'text-mute' : 'font-bold'}`}>{n.title}</div>
                  <div className="text-xs text-mute">{formatDateTime(n.createdAt)}</div>
                </button>))}
            </div>
          )}
          <Link to="/ho-so" aria-label="Hồ sơ cá nhân"><Avatar name={user!.displayName} src={user!.avatarUrl} /></Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4 pb-28 md:pb-10"><Outlet /></main>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-line bg-card md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} aria-label={label}
            className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] ${isActive ? 'text-accent font-bold' : 'text-mute'}`}>
            <Icon size={20} />{label}
          </NavLink>
        ))}
      </nav>
      <button aria-label="Thêm giao dịch" onClick={() => setQuick(true)}
        className="fab fixed right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-fg shadow-lg"><Plus size={26} /></button>
      {quick && <TxForm onClose={() => setQuick(false)} />}
    </div>
  )
}
