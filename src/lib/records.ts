import { tr } from './i18n'
import type { PersonalRecord, Workout, WorkoutExercise } from '../types'
import { estimate1rm, exerciseVolume, isWorkingSet } from './stats'

type Kind = PersonalRecord['kind']
export type Bests = Record<Kind, number>

export const KIND_LABELS: Record<Kind, string> = {
  beban: tr('Beban terberat'),
  '1rm': tr('Estimasi 1RM'),
  volume: tr('Volume satu sesi'),
}

export function bestsOf(exercises: WorkoutExercise[]): Bests {
  const bests: Bests = { beban: 0, '1rm': 0, volume: 0 }
  let volume = 0
  for (const exercise of exercises) {
    if (exercise.measure === 'detik') continue
    volume += exerciseVolume(exercise)
    for (const set of exercise.sets.filter(isWorkingSet)) {
      const weight = set.weightKg ?? 0
      bests.beban = Math.max(bests.beban, weight)
      bests['1rm'] = Math.max(bests['1rm'], estimate1rm(weight, set.reps ?? 0) ?? 0)
    }
  }
  bests.volume = volume
  return bests
}

const historyBests = (history: Workout[], exerciseId: string): Bests => {
  const best: Bests = { beban: 0, '1rm': 0, volume: 0 }
  for (const workout of history) {
    const current = bestsOf(workout.exercises.filter((e) => e.exerciseId === exerciseId))
    for (const kind of Object.keys(best) as Kind[]) best[kind] = Math.max(best[kind], current[kind])
  }
  return best
}

/** Rekor yang dipecahkan sebuah latihan. Sesi pertama suatu gerakan menjadi patokan, bukan rekor. */
export function recordsIn(workout: Workout, history: Workout[]): PersonalRecord[] {
  const earlier = history.filter((w) => w.id !== workout.id && w.startedAt < workout.startedAt)
  const ids = [...new Set(workout.exercises.map((e) => e.exerciseId))]
  return ids.flatMap((exerciseId) => {
    const before = historyBests(earlier, exerciseId)
    const now = bestsOf(workout.exercises.filter((e) => e.exerciseId === exerciseId))
    return (Object.keys(now) as Kind[])
      .filter((kind) => before[kind] > 0 && now[kind] > before[kind] + 1e-6)
      .map((kind) => ({
        exerciseId,
        kind,
        value: now[kind],
        previousValue: before[kind],
        workoutId: workout.id,
        achievedAt: workout.startedAt,
      }))
  })
}

/** Rekor beban/1RM yang baru pecah karena satu set, dibanding riwayat dan set lain di sesi ini. */
export function liveRecords(
  exerciseId: string,
  setId: string,
  session: WorkoutExercise[],
  history: Workout[],
): Kind[] {
  const past = historyBests(history, exerciseId)
  const same = session.filter((e) => e.exerciseId === exerciseId)
  const without = bestsOf(same.map((e) => ({ ...e, sets: e.sets.filter((s) => s.id !== setId) })))
  const only = bestsOf(same.map((e) => ({ ...e, sets: e.sets.filter((s) => s.id === setId) })))
  return (['beban', '1rm'] as const).filter(
    (kind) => past[kind] > 0 && only[kind] > Math.max(past[kind], without[kind]) + 1e-6,
  )
}

/** Semua rekor sepanjang riwayat, dihitung sekali jalan dari yang terlama. */
export function allRecords(history: Workout[]): PersonalRecord[] {
  const best = new Map<string, Bests>()
  const found: PersonalRecord[] = []
  for (const workout of [...history].sort((a, b) => a.startedAt.localeCompare(b.startedAt))) {
    for (const exerciseId of new Set(workout.exercises.map((e) => e.exerciseId))) {
      const before = best.get(exerciseId) ?? { beban: 0, '1rm': 0, volume: 0 }
      const now = bestsOf(workout.exercises.filter((e) => e.exerciseId === exerciseId))
      const next = { ...before }
      for (const kind of Object.keys(now) as Kind[]) {
        if (before[kind] > 0 && now[kind] > before[kind] + 1e-6) {
          found.push({ exerciseId, kind, value: now[kind], previousValue: before[kind], workoutId: workout.id, achievedAt: workout.startedAt })
        }
        next[kind] = Math.max(before[kind], now[kind])
      }
      best.set(exerciseId, next)
    }
  }
  return found
}

export function recordCounts(history: Workout[]) {
  const counts = new Map<string, number>()
  for (const record of allRecords(history)) counts.set(record.workoutId, (counts.get(record.workoutId) ?? 0) + 1)
  return counts
}
