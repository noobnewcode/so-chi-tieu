import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../store/auth'
import { Avatar } from '../components/layout/AppShell'
import { btn2Cls, btnCls, Card, Field, inputCls } from '../components/ui'
import { formatDate } from '../lib/format'
import { pwError } from '../lib/validate'

function resize(file: File, size = 160): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file)
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = size
      const s = Math.min(img.width, img.height)
      c.getContext('2d')!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size)
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => rej(new Error('Không đọc được ảnh.'))
    img.src = url
  })
}

export default function Profile() {
  const { user, updateProfile, changePassword, signOut } = useAuth()
  const nav = useNavigate()
  const u = user!
  const [name, setName] = useState(u.displayName)
  const [pw, setPw] = useState(''), [msg, setMsg] = useState(''), [err, setErr] = useState('')
  const days = Math.max(0, Math.floor((Date.now() - new Date(u.createdAt).getTime()) / 864e5))

  const run = async (fn: () => Promise<void>, ok: string) => {
    setMsg(''); setErr('')
    try { await fn(); setMsg(ok) } catch (e) { setErr((e as Error).message) }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <div className="mb-4 flex items-center gap-4">
          <Avatar name={u.displayName} src={u.avatarUrl} size={72} />
          <div>
            <div className="text-lg font-bold">{u.displayName}</div>
            <div className="text-sm text-mute">{u.email}</div>
            <div className="text-sm text-mute">Tham gia {formatDate(u.createdAt)} · {days} ngày</div>
          </div>
        </div>
        <label className={btn2Cls + ' inline-block cursor-pointer'}>
          Đổi ảnh đại diện
          <input type="file" accept="image/*" hidden onChange={e => {
            const f = e.target.files?.[0]
            if (f) run(async () => updateProfile({ avatarUrl: await resize(f) }), 'Đã cập nhật ảnh đại diện.')
          }} />
        </label>
        <Field label="Tên hiển thị"><input className={inputCls + ' mt-4'} value={name} onChange={e => setName(e.target.value)} /></Field>
        <button className={btnCls} disabled={!name.trim() || name === u.displayName}
          onClick={() => run(() => updateProfile({ displayName: name.trim() }), 'Đã lưu tên hiển thị.')}>Lưu tên</button>
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">Đổi mật khẩu</h2>
        <Field label="Mật khẩu mới"><input className={inputCls} type="password" value={pw} autoComplete="new-password" onChange={e => setPw(e.target.value)} /></Field>
        <button className={btnCls} onClick={() => {
          const m = pwError(pw); if (m) return setErr(m)
          run(async () => { await changePassword(pw); setPw('') }, 'Đã đổi mật khẩu.')
        }}>Đổi mật khẩu</button>
        <p role="alert" className="mt-3 min-h-[1.25rem] text-sm text-expense">{err}</p>
        {msg && <p className="text-sm text-income">{msg}</p>}
        <hr className="my-5 border-line" />
        <button className={btn2Cls + ' w-full'} onClick={async () => { await signOut(); nav('/dang-nhap') }}>Đăng xuất</button>
      </Card>
    </div>
  )
}
