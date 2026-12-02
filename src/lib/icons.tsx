import { BookOpen, Briefcase, Car, Coffee, Dumbbell, Gamepad2, Gift, GraduationCap, HeartPulse, Home,
  Plane, ShoppingBag, Smartphone, Tag, TrendingUp, Utensils, Wallet, Zap, type LucideIcon } from 'lucide-react'
export const ICONS: Record<string, LucideIcon> = {
  utensils: Utensils, car: Car, zap: Zap, bag: ShoppingBag, game: Gamepad2, heart: HeartPulse, edu: GraduationCap,
  home: Home, tag: Tag, wallet: Wallet, gift: Gift, trend: TrendingUp, work: Briefcase, coffee: Coffee,
  plane: Plane, phone: Smartphone, gym: Dumbbell, book: BookOpen,
}
export function CatIcon({ name, size = 18 }: { name: string; size?: number }) {
  const I = ICONS[name] ?? Tag
  return <I size={size} />
}
