import { MUSCLES, type Exercise, type Muscle, type Workout } from '../types'
import { isStretch } from '../data/exercises'
import { tr } from './i18n'

export type MuscleSets = Record<Muscle, number>

export const emptySets = () => Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, 0])) as MuscleSets

export const between = (workouts: Workout[], from: number, to: number) =>
  workouts.filter((w) => {
    const time = Date.parse(w.startedAt)
    return time >= from && time < to
  })

/** Set kerja (selesai, bukan pemanasan) per otot. Otot pendukung dihitung sebesar `secondary`. */
export function setsByMuscle(workouts: Workout[], exercises: Exercise[], secondary = 0): MuscleSets {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  const total = emptySets()
  for (const workout of workouts) {
    for (const item of workout.exercises) {
      const exercise = byId.get(item.exerciseId)
      if (!exercise || isStretch(exercise.id)) continue
      const sets = item.sets.filter((s) => s.completed && s.type !== 'pemanasan').length
      total[exercise.muscle] += sets
      if (secondary) for (const muscle of exercise.secondaryMuscles) total[muscle] += sets * secondary
    }
  }
  return total
}

export const GROUPS: { label: string; muscles: Muscle[] }[] = [
  { label: tr('Dada'), muscles: ['dada'] },
  { label: tr('Perut'), muscles: ['perut'] },
  { label: tr('Bahu'), muscles: ['bahu'] },
  { label: tr('Lengan'), muscles: ['bisep', 'trisep', 'lengan-bawah'] },
  { label: tr('Kaki'), muscles: ['paha-depan', 'paha-belakang', 'bokong', 'betis'] },
  { label: tr('Punggung'), muscles: ['punggung'] },
]

export const groupSets = (sets: MuscleSets) => GROUPS.map((g) => g.muscles.reduce((sum, m) => sum + sets[m], 0))
