import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../store/auth'
import { isEmail, pwError } from '../lib/validate'
import { btnCls, Card, Field, inputCls } from '../components/ui'

const TITLES = { login: 'Đăng nhập', register: 'Tạo tài khoản', forgot: 'Quên mật khẩu' }

export default function AuthPage({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
  const { user, mode: backend, signIn, signUp, resetPassword } = useAuth()
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '' })
  const [err, setErr] = useState(''), [info, setInfo] = useState(''), [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/" replace />
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setInfo('')
    if (!isEmail(f.email)) return setErr('Email không hợp lệ.')
    if (mode === 'login' && !f.pw) return setErr('Nhập mật khẩu.')
    if (mode === 'register') {
      if (!f.name.trim()) return setErr('Nhập tên hiển thị.')
      const m = pwError(f.pw); if (m) return setErr(m)
      if (f.pw !== f.pw2) return setErr('Mật khẩu nhập lại không khớp.')
    }
    setBusy(true)
    try {
      const email = f.email.trim()
      if (mode === 'login') await signIn(email, f.pw)
      else if (mode === 'register') await signUp(email, f.pw, f.name.trim())
      else { await resetPassword(email); setInfo('Nếu email này có tài khoản, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu.') }
    } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-3xl font-extrabold tracking-tight">Sổ chi tiêu</h1>
        <p className="mb-5 text-mute">Biết tiền đi đâu, giữ được nhiều hơn.</p>
        <Card>
          <h2 className="mb-4 text-lg font-bold">{TITLES[mode]}</h2>
          <form onSubmit={submit} noValidate>
            {mode === 'register' && <Field label="Tên hiển thị"><input className={inputCls} value={f.name} onChange={set('name')} autoComplete="name" /></Field>}
            <Field label="Email"><input className={inputCls} type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
            {mode !== 'forgot' && <Field label="Mật khẩu"><input className={inputCls} type="password" value={f.pw} onChange={set('pw')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></Field>}
            {mode === 'register' && <Field label="Nhập lại mật khẩu"><input className={inputCls} type="password" value={f.pw2} onChange={set('pw2')} autoComplete="new-password" /></Field>}
            <p role="alert" className="min-h-[1.25rem] text-sm text-expense">{err}</p>
            {info && <p className="mb-2 text-sm text-income">{info}</p>}
            <button className={btnCls + ' mt-2 w-full'} disabled={busy}>
              {busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : mode === 'register' ? 'Tạo tài khoản' : 'Gửi hướng dẫn'}
            </button>
          </form>
          <div className="mt-4 flex justify-between text-sm">
            {mode === 'login' ? <>
              <Link className="text-accent" to="/dang-ky">Tạo tài khoản</Link>
              <Link className="text-accent" to="/quen-mat-khau">Quên mật khẩu?</Link></>
            : <Link className="text-accent" to="/dang-nhap">Quay lại đăng nhập</Link>}
          </div>
        </Card>
        {backend === 'local' && mode === 'login' &&
          <p className="mt-4 text-center text-sm text-mute">Chế độ demo: demo@example.com / Demo@123</p>}
      </div>
    </div>
  )
}
