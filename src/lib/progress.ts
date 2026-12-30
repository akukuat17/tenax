import { tr } from './i18n'
import type { Workout } from '../types'
import { bestsOf, type Bests } from './records'
import { isWorkingSet } from './stats'

export const RANGES = { 1: tr('1 bulan'), 3: tr('3 bulan'), 12: tr('1 tahun') } as const
export type Range = keyof typeof RANGES

export interface Point extends Bests {
  /** Volume set tunggal terbesar (beban × repetisi). */
  volumeSet: number
  time: number
  workoutId: string
}

/** Satu titik per latihan yang memuat gerakan ini, urut dari yang terlama. */
export function progressPoints(history: Workout[], exerciseId: string): Point[] {
  return history
    .flatMap((workout) => {
      const mine = workout.exercises.filter((e) => e.exerciseId === exerciseId)
      if (!mine.length) return []
      const sets = mine.filter((e) => e.measure !== 'detik').flatMap((e) => e.sets.filter(isWorkingSet))
      const volumeSet = Math.max(0, ...sets.map((s) => (s.weightKg ?? 0) * (s.reps ?? 0)))
      return [{ time: Date.parse(workout.startedAt), workoutId: workout.id, volumeSet, ...bestsOf(mine) }]
    })
    .sort((a, b) => a.time - b.time)
}

export function rangeStart(range: Range, now = new Date()) {
  const day = now.getDate()
  const start = new Date(now.getFullYear(), now.getMonth() - range, 1)
  // 31 Maret mundur sebulan menjadi 28/29 Februari, bukan melompat ke Maret.
  start.setDate(Math.min(day, new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()))
  return start.getTime()
}

/** Gerakan yang punya data beban (bukan hitungan detik), paling sering dilatih di atas. */
export function trackedExercises(history: Workout[]) {
  const found = new Map<string, { id: string; name: string; count: number }>()
  for (const workout of history) {
    for (const e of workout.exercises) {
      if (e.measure === 'detik') continue
      const entry = found.get(e.exerciseId) ?? { id: e.exerciseId, name: e.exerciseName, count: 0 }
      entry.count++
      found.set(e.exerciseId, entry)
    }
  }
  return [...found.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id'))
}
