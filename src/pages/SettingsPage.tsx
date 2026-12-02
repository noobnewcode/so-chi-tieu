import { useAuth } from '../store/auth'
import { ACCENTS } from '../theme/ThemeApplier'
import { btn2Cls, Card, Seg } from '../components/ui'
import { useData } from '../store/data'
import InstallCard from '../components/InstallCard'
import { formatMoney } from '../lib/format'

const Row = ({ label, children }: { label: string; children: React.ReactNode }) =>
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4 last:border-0">
    <span className="font-medium">{label}</span>{children}</div>

export default function SettingsPage() {
  const { user, updateSettings } = useAuth()
  const { seedDemo } = useData()
  const s = user!.settings
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-extrabold">Cài đặt giao diện</h1>
      <Card>
        <Row label="Chế độ màu">
          <Seg value={s.themeMode} onChange={v => updateSettings({ themeMode: v })}
            options={[['light', 'Sáng'], ['dark', 'Tối'], ['system', 'Theo hệ thống']]} />
        </Row>
        <Row label="Màu chủ đạo">
          <div className="flex gap-2">
            {Object.entries(ACCENTS).map(([k, a]) => (
              <button key={k} aria-label={a.label} aria-pressed={s.accent === k} title={a.label}
                onClick={() => updateSettings({ accent: k })}
                className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-card ${s.accent === k ? 'ring-2 ring-ink' : ''}`}
                style={{ background: `rgb(${a.l.join(',')})` }} />
            ))}
          </div>
        </Row>
        <Row label="Mật độ hiển thị">
          <Seg value={s.density} onChange={v => updateSettings({ density: v })}
            options={[['compact', 'Gọn'], ['comfortable', 'Thoải mái']]} />
        </Row>
        <Row label={`Độ bo góc (${s.radius}px)`}>
          <input type="range" min={0} max={24} value={s.radius} aria-label="Độ bo góc"
            onChange={e => updateSettings({ radius: +e.target.value })} className="w-44 accent-[rgb(var(--accent))]" />
        </Row>
        <Row label="Đơn vị tiền tệ">
          <div className="flex items-center gap-3">
            <span className="text-sm text-mute">{formatMoney(1250000, s.currency)}</span>
            <Seg value={s.currency} onChange={v => updateSettings({ currency: v })}
              options={[['VND', '₫'], ['USD', '$']]} />
          </div>
        </Row>
      </Card>
      <p className="mt-3 text-sm text-mute">Cài đặt được lưu theo tài khoản của bạn.</p>
      <InstallCard />
      <Card className="mt-4">
        <div className="font-medium">Dữ liệu mẫu</div>
        <p className="my-2 text-sm text-mute">Thêm khoảng 40 giao dịch trong 6 tháng, 2 mục tiêu tiết kiệm và vài hạn mức để dùng thử.</p>
        <button className={btn2Cls} onClick={() => { if (confirm('Thêm dữ liệu mẫu vào tài khoản này?')) seedDemo() }}>Nạp dữ liệu mẫu</button>
      </Card>
    </div>
  )
}
