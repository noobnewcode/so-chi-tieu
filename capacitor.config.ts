import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'vn.sochitieu.app',        // đổi thành mã riêng của bạn trước khi phát hành (không dấu, dạng tên.miền.ngược)
  appName: 'Sổ chi tiêu',
  webDir: 'dist',
  server: { androidScheme: 'https' },
}
export default config
