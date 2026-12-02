import { useState } from 'react'
import { AlarmClock, BellRing, CalendarClock, Plus, Target, Trash2, TriangleAlert, type LucideIcon } from 'lucide-react'
import { btn2Cls, btnCls, Card, Field, inputCls } from '../components/ui'
import { Modal, MoneyInput } from '../components/ui2'
import { formatDateTime } from '../lib/format'
import { useAuth } from '../store/auth'
import { isNative } from '../lib/native'
import { useData, useMoney } from '../store/data'

const KIND: Record<string, LucideIcon> = { daily_reminder: AlarmClock, bill_due: CalendarClock, budget_80: TriangleAlert, budget_100: TriangleAlert, goal_done: Target }

function BillForm({ onClose }: { onClose: () => void }) {
  const { saveBill, toast } = useData()
  const [name, setName] = useState(''), [amt, setAmt] = useState(0), [day, setDay] = useState(1), [before, setBefore] = useState(3)
  return (
    <Modal title="Thêm khoản thanh toán định kỳ" onClose={onClose}>
      <Field label="Tên khoản"><input className={inputCls} value={name} maxLength={40} placeholder="Tiền nhà, điện nước, internet…" onChange={e => setName(e.target.value)} /></Field>
      <Field label="Số tiền (không bắt buộc)"><MoneyInput value={amt} onChange={setAmt} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Hạn thanh toán (ngày)"><input type="number" min={1} max={31} className={inputCls} value={day} onChange={e => setDay(Math.min(31, Math.max(1, +e.target.value || 1)))} /></Field>
        <Field label="Nhắc trước (ngày)"><input type="number" min={0} max={30} className={inputCls} value={before} onChange={e => setBefore(Math.min(30, Math.max(0, +e.target.value || 0)))} /></Field>
      </div>
      <button className={btnCls + ' mt-2 w-full'} disabled={!name.trim()}
        onClick={async () => { await saveBill({ id: crypto.randomUUID(), name: name.trim(), amount: amt || null, dueDay: day, remindDaysBefore: before }); toast('Đã thêm khoản định kỳ.'); onClose() }}>Lưu</button>
    </Modal>
  )
}

export default function NotificationsPage() {
  const { user, updateSettings } = useAuth()
  const { notifs, bills, saveNotif, markAllRead, delBill } = useData(), money = useMoney()
  const s = user!.settings
  const [bf, setBf] = useState(false)
  const [perm, setPerm] = useState<string>(isNative ? 'native' : 'Notification' in window ? Notification.permission : 'unsupported')
  const unread = notifs.filter(n => !n.isRead).length

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_360px] md:items-start">
      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-xl font-extrabold">Thông báo {unread > 0 && <span className="text-base text-expense">({unread} mới)</span>}</h1>
          {unread > 0 && <button className="text-sm text-accent" onClick={markAllRead}>Đánh dấu đã đọc hết</button>}
        </div>
        {notifs.length === 0 ? <p className="py-8 text-center text-mute">Chưa có thông báo. Cảnh báo hạn mức, nhắc nhở và tin vui về mục tiêu sẽ hiện ở đây.</p> :
          <ul>{notifs.map(n => {
            const I = KIND[n.kind] ?? BellRing
            return (
              <li key={n.id}><button onClick={() => !n.isRead && saveNotif({ ...n, isRead: true })}
                className="flex w-full items-start gap-3 border-t border-line py-3 text-left first:border-0">
                <span className={`mt-0.5 grid h-9 w-9 flex-none place-items-center rounded-app ${n.kind === 'budget_100' ? 'bg-expense/15 text-expense' : n.kind === 'goal_done' ? 'bg-income/15 text-income' : 'bg-bg text-mute'}`}><I size={18} /></span>
                <span className="min-w-0 flex-1">
                  <span className={`block ${n.isRead ? 'text-mute' : 'font-bold'}`}>{n.title}</span>
                  {n.body && <span className="block text-sm text-mute">{n.body}</span>}
                  <span className="block text-xs text-mute">{formatDateTime(n.createdAt)}</span>
                </span>
                {!n.isRead && <span className="mt-2 h-2.5 w-2.5 flex-none rounded-full bg-accent" aria-label="Chưa đọc" />}
              </button></li>)
          })}</ul>}
      </Card>

      <div className="grid gap-4">
        <Card>
          <h2 className="mb-3 font-bold">Nhắc ghi chép hằng ngày</h2>
          <label className="mb-3 flex items-center justify-between gap-3">
            <span>Bật nhắc nhở</span>
            <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--accent))]" checked={s.dailyReminder} onChange={e => updateSettings({ dailyReminder: e.target.checked })} />
          </label>
          <Field label="Giờ nhắc"><input type="time" className={inputCls} value={s.reminderTime} disabled={!s.dailyReminder} onChange={e => updateSettings({ reminderTime: e.target.value })} /></Field>
          {perm === 'native' && <div className="text-sm text-mute">Nhắc nhở do hệ điều hành gửi, kể cả khi đã đóng app. Hãy cho phép thông báo khi được hỏi.</div>}
          <div className={perm === 'native' ? 'hidden' : 'text-sm text-mute'}>Thông báo trình duyệt: {perm === 'granted' ? 'đã bật' : perm === 'denied' ? 'đã bị chặn trong trình duyệt' : perm === 'unsupported' ? 'trình duyệt không hỗ trợ' : 'chưa bật'}</div>
          {(perm === 'default') && <button className={btn2Cls + ' mt-2 !py-2'} onClick={async () => setPerm(await Notification.requestPermission())}>Cho phép thông báo trình duyệt</button>}
          <p className="mt-3 text-xs text-mute">Bản web chỉ nhắc khi ứng dụng đang mở. Bản cài trên iOS/Android nhắc cả khi đã đóng app.</p>
        </Card>

        <Card>
          <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">Khoản thanh toán định kỳ</h2>
            <button aria-label="Thêm khoản định kỳ" className="p-1 text-accent" onClick={() => setBf(true)}><Plus size={20} /></button></div>
          {bills.length === 0 ? <p className="text-sm text-mute">Thêm tiền nhà, điện nước, internet để được nhắc trước hạn.</p> :
            <ul>{bills.map(b => (
              <li key={b.id} className="flex items-center gap-2 border-t border-line py-2 first:border-0">
                <div className="min-w-0 flex-1"><div className="truncate font-medium">{b.name}</div>
                  <div className="text-sm text-mute">Ngày {b.dueDay} hằng tháng · nhắc trước {b.remindDaysBefore} ngày{b.amount ? ' · ' + money(b.amount) : ''}</div></div>
                <button aria-label={`Xóa ${b.name}`} className="p-2 text-mute hover:text-expense" onClick={() => confirm(`Xóa "${b.name}"?`) && delBill(b.id)}><Trash2 size={16} /></button>
              </li>))}</ul>}
        </Card>
      </div>
      {bf && <BillForm onClose={() => setBf(false)} />}
    </div>
  )
}
