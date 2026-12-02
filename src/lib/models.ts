export type TxType = 'income' | 'expense'
export type Source = 'cash' | 'bank' | 'ewallet'
export const SOURCES: Record<Source, string> = { cash: 'Tiền mặt', bank: 'Ngân hàng', ewallet: 'Ví điện tử' }
export interface Category { id: string; name: string; type: TxType; icon: string; color?: string | null; isDefault?: boolean }
export interface Tx { id: string; type: TxType; amount: number; occurredAt: string; categoryId: string | null; source: Source; note?: string | null }
export interface Goal { id: string; name: string; targetAmount: number; currentAmount: number; deadline?: string | null; completedAt?: string | null }
export interface GoalEntry { id: string; goalId: string; amount: number; createdAt: string }
export interface Budget { id: string; categoryId: string | null; limitAmount: number }
export interface Target { id: string; period: 'month' | 'year'; targetAmount: number }
export interface Bill { id: string; name: string; amount?: number | null; dueDay: number; remindDaysBefore: number }
export interface Notif { id: string; kind: string; title: string; body?: string | null; dedupeKey?: string | null; isRead: boolean; createdAt: string }
