import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/auth'
import { btnCls, Card, Field, inputCls } from '../components/ui'
import { pwError } from '../lib/validate'

export default function ResetPassword() {
  const { user, loading, changePassword } = useAuth()
  const nav = useNavigate()
  const [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr('')
    const m = pwError(pw); if (m) return setErr(m)
    if (pw !== pw2) return setErr('Mật khẩu nhập lại không khớp.')
    setBusy(true)
    try { await changePassword(pw); nav('/', { replace: true }) } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-sm"><Card>
        <h1 className="mb-4 text-lg font-bold">Đặt mật khẩu mới</h1>
        {loading ? <p className="text-mute">Đang xác thực liên kết…</p> : !user ? <>
          <p className="text-sm text-expense">Liên kết không hợp lệ hoặc đã hết hạn.</p>
          <Link className="mt-3 inline-block text-accent" to="/quen-mat-khau">Gửi lại email đặt lại mật khẩu</Link></> :
        <form onSubmit={submit} noValidate>
          <Field label="Mật khẩu mới"><input className={inputCls} type="password" autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} /></Field>
          <Field label="Nhập lại mật khẩu"><input className={inputCls} type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} /></Field>
          <p role="alert" className="min-h-[1.25rem] text-sm text-expense">{err}</p>
          <button className={btnCls + ' mt-2 w-full'} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu mật khẩu mới'}</button>
        </form>}
      </Card></div>
    </div>
  )
}
