// Lớp lưu trữ chung: cùng một giao diện cho LocalStorage (demo) và Supabase.
import { sb } from './adapter/supabaseAdapter'

export interface Repo {
  list<T>(table: string): Promise<T[]>
  upsert(table: string, row: { id: string }): Promise<void>
  remove(table: string, id: string): Promise<void>
}

export function localRepo(uid: string): Repo {
  const key = (t: string) => `sct_d_${uid}_${t}`
  const rd = (t: string): any[] => JSON.parse(localStorage.getItem(key(t)) || '[]')
  return {
    async list<T>(t: string) { return rd(t) as T[] },
    async upsert(t, row) {
      const a = rd(t), i = a.findIndex(x => x.id === row.id)
      if (i >= 0) a[i] = row; else a.push(row)
      localStorage.setItem(key(t), JSON.stringify(a))
    },
    async remove(t, id) { localStorage.setItem(key(t), JSON.stringify(rd(t).filter(x => x.id !== id))) },
  }
}

const snake = (s: string) => s.replace(/[A-Z]/g, m => '_' + m.toLowerCase())
const camel = (s: string) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
const conv = (o: object, f: (s: string) => string) => Object.fromEntries(Object.entries(o).map(([k, v]) => [f(k), v]))

export function supabaseRepo(uid: string): Repo {
  return {
    async list<T>(t: string) {
      const r = await sb().from(t).select('*')
      if (r.error) throw new Error(r.error.message)
      return (r.data as object[]).map(x => conv(x, camel)) as T[]
    },
    async upsert(t, row) {
      const r = await sb().from(t).upsert({ ...conv(row, snake), user_id: uid })
      if (r.error) throw new Error(r.error.message)
    },
    async remove(t, id) {
      const r = await sb().from(t).delete().eq('id', id)
      if (r.error) throw new Error(r.error.message)
    },
  }
}
