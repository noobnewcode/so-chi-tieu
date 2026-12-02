import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './store/auth'
import { DataProvider } from './store/data'
import AppShell from './components/layout/AppShell'
import AuthPage from './pages/AuthPage'
import BudgetsPage from './pages/BudgetsPage'
import CalendarPage from './pages/CalendarPage'
import GoalsPage from './pages/GoalsPage'
import NotificationsPage from './pages/NotificationsPage'
import Profile from './pages/Profile'
import ResetPassword from './pages/ResetPassword'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'
import TransactionsPage from './pages/TransactionsPage'

function Guard() {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-8 text-mute">Đang tải…</div>
  return user ? <DataProvider><AppShell /></DataProvider> : <Navigate to="/dang-nhap" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/dang-nhap" element={<AuthPage mode="login" />} />
      <Route path="/dang-ky" element={<AuthPage mode="register" />} />
      <Route path="/quen-mat-khau" element={<AuthPage mode="forgot" />} />
      <Route path="/dat-lai-mat-khau" element={<ResetPassword />} />
      <Route element={<Guard />}>
        <Route index element={<CalendarPage />} />
        <Route path="giao-dich" element={<TransactionsPage />} />
        <Route path="bao-cao" element={<ReportsPage />} />
        <Route path="muc-tieu" element={<GoalsPage />} />
        <Route path="han-muc" element={<BudgetsPage />} />
        <Route path="thong-bao" element={<NotificationsPage />} />
        <Route path="ho-so" element={<Profile />} />
        <Route path="cai-dat" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
