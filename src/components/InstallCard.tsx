import { useEffect, useState } from 'react'
import { btnCls, Card } from './ui'

export default function InstallCard() {
  const [, force] = useState(0)
  useEffect(() => {
    const h = () => force(n => n + 1)
    addEventListener('beforeinstallprompt', h); addEventListener('appinstalled', h)
    return () => { removeEventListener('beforeinstallprompt', h); removeEventListener('appinstalled', h) }
  }, [])
  const bip = (window as any).__bip
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  return (
    <Card className="mt-4">
      <div className="font-medium">Cài ứng dụng lên điện thoại</div>
      {standalone ? <p className="mt-2 text-sm text-mute">Ứng dụng đã được cài đặt và đang chạy toàn màn hình.</p>
        : bip ? <>
            <p className="my-2 text-sm text-mute">Mở từ màn hình chính như một app thật, dùng được cả khi mất mạng.</p>
            <button className={btnCls} onClick={async () => { bip.prompt(); await bip.userChoice; (window as any).__bip = null; force(n => n + 1) }}>Cài đặt ứng dụng</button></>
        : ios ? <p className="mt-2 text-sm text-mute">Trên iPhone: mở bằng Safari, bấm nút Chia sẻ, chọn "Thêm vào MH chính". Cần iOS 16.4 trở lên để nhận thông báo.</p>
        : <p className="mt-2 text-sm text-mute">Mở menu của trình duyệt và chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính". Cần mở bằng địa chỉ HTTPS.</p>}
    </Card>
  )
}
