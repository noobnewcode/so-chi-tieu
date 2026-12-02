// Cầu nối với bản app iOS/Android (Capacitor). Trên web các hàm này không làm gì.
import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'

export const isNative = Capacitor.isNativePlatform()

async function allowed() {
  const p = await LocalNotifications.checkPermissions()
  if (p.display === 'granted') return true
  return (await LocalNotifications.requestPermissions()).display === 'granted'
}

export async function scheduleReminders(o: { daily: boolean; time: string; bills: { name: string; dueDay: number; remindDaysBefore: number }[] }) {
  if (!isNative) return
  const pending = await LocalNotifications.getPending()
  if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications })
  const list: LocalNotificationSchema[] = []
  if (o.daily) {
    const [hour, minute] = o.time.split(':').map(Number)
    list.push({ id: 1, title: 'Ghi chép chi tiêu hôm nay', body: 'Đừng quên ghi lại các khoản thu chi trong ngày.',
      schedule: { on: { hour, minute }, allowWhileIdle: true } })
  }
  o.bills.forEach((b, i) => {
    const day = Math.min(28, Math.max(1, b.dueDay - b.remindDaysBefore))   // nhắc hằng tháng lúc 8:00
    list.push({ id: 100 + i, title: `Sắp đến hạn: ${b.name}`, body: `Hạn thanh toán ngày ${b.dueDay} hằng tháng.`,
      schedule: { on: { day, hour: 8, minute: 0 }, allowWhileIdle: true } })
  })
  if (!list.length || !(await allowed())) return
  await LocalNotifications.schedule({ notifications: list })
}
