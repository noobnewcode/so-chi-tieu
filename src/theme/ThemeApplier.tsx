import { useEffect } from 'react'
import type { Settings } from '../lib/types'

// [màu ở chế độ sáng, màu ở chế độ tối]
export const ACCENTS: Record<string, { label: string; l: number[]; d: number[] }> = {
  blue:   { label: 'Xanh dương', l: [37, 99, 235],  d: [96, 165, 250] },
  teal:   { label: 'Xanh ngọc',  l: [13, 148, 136], d: [45, 212, 191] },
  purple: { label: 'Tím',        l: [124, 58, 237], d: [167, 139, 250] },
  pink:   { label: 'Hồng pastel', l: [219, 112, 147], d: [244, 164, 192] },
  orange: { label: 'Cam',        l: [234, 88, 12],  d: [251, 146, 60] },
  mono:   { label: 'Đen trắng',  l: [21, 38, 43],   d: [230, 240, 238] },
}

export function ThemeApplier({ settings }: { settings: Settings }) {
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = settings.themeMode === 'dark' || (settings.themeMode === 'system' && mq.matches)
      const a = ACCENTS[settings.accent] ?? ACCENTS.blue, r = document.documentElement
      r.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0F1B1E' : '#EEF3F2')
      r.style.setProperty('--accent', (dark ? a.d : a.l).join(' '))
      r.style.setProperty('--accent-fg', dark ? '15 27 30' : '255 255 255')
      r.style.setProperty('--radius', settings.radius + 'px')
      r.style.setProperty('--pad', settings.density === 'compact' ? '12px' : '18px')
    }
    apply(); mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [settings])
  return null
}
