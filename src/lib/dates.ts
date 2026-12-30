import { LOCALE, tr } from './i18n'
import type { Workout } from '../types'

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
/** Minggu dimulai hari Senin. */
export const startOfWeek = (date: Date) => addDays(date, -((date.getDay() + 6) % 7))
/** Kunci tanggal menurut zona waktu perangkat, bukan UTC. */
export const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export function workoutsThisWeek(workouts: Workout[], now = new Date()) {
  const from = startOfWeek(now).getTime()
  const to = addDays(startOfWeek(now), 7).getTime()
  return workouts.filter((w) => {
    const time = Date.parse(w.startedAt)
    return time >= from && time < to
  })
}

/** Sel kalender satu bulan; null untuk sel kosong sebelum tanggal 1. */
export function monthCells(year: number, month: number): (Date | null)[] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return [...Array<null>(offset).fill(null), ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1))]
}

export const newestFirst = (workouts: Workout[]) => [...workouts].sort((a, b) => b.startedAt.localeCompare(a.startedAt))

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })

export function relativeDay(iso: string, now = new Date()) {
  const days = Math.round((startOfDay(now).getTime() - startOfDay(new Date(iso)).getTime()) / 86_400_000)
  if (days === 0) return tr('Hari ini')
  if (days === 1) return tr('Kemarin')
  return days > 1 && days < 7 ? tr('{0} hari lalu', days) : shortDate(iso)
}
