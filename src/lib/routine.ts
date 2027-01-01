import { tr } from './i18n'
import type { Routine, RoutineExercise } from '../types'
import { createId } from './id'

export const LIMITS = {
  sets: { min: 1, max: 20, step: 1 },
  reps: { min: 1, max: 100, step: 1 },
  seconds: { min: 5, max: 600, step: 5 },
  rest: { min: 0, max: 600, step: 15 },
}

export const newRoutineExercise = (exerciseId: string, restSeconds: number, timed: boolean): RoutineExercise => ({
  id: createId(),
  exerciseId,
  targetSets: 3,
  targetReps: timed ? 30 : 10,
  restSeconds,
})

/** Ganti gerakan tanpa mengubah set dan istirahat. Target diulang bila satuannya beda (repetisi/detik). */
export function swapExercise(item: RoutineExercise, exerciseId: string, wasTimed: boolean, timed: boolean): RoutineExercise {
  if (wasTimed === timed) return { ...item, exerciseId }
  return { ...item, exerciseId, targetReps: timed ? 30 : 10, targetRepsMax: undefined }
}

export function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

export function copyName(name: string, taken: string[]): string {
  const used = new Set(taken.map((item) => item.toLowerCase()))
  let candidate = tr('{0} (salinan)', name)
  for (let n = 2; used.has(candidate.toLowerCase()); n++) candidate = tr('{0} (salinan {1})', name, n)
  return candidate
}

export function duplicateRoutine(source: Routine, taken: string[]): Routine {
  const now = new Date().toISOString()
  return {
    ...source,
    id: createId(),
    name: copyName(source.name, taken),
    exercises: source.exercises.map((item) => ({ ...item, id: createId() })),
    createdAt: now,
    updatedAt: now,
  }
}

export function formatTarget(item: RoutineExercise, timed: boolean) {
  const max = item.targetRepsMax
  const reps = max && max > item.targetReps ? `${item.targetReps}–${max}` : String(item.targetReps)
  return tr('{0} set • {1} {2}', item.targetSets, reps, timed ? tr('dtk') : 'rep')
}

export function restSummary(routine: Routine) {
  const values = new Set(routine.exercises.map((item) => item.restSeconds))
  if (values.size === 0) return tr('tanpa gerakan')
  return values.size === 1 ? tr('{0} dtk istirahat', [...values][0]) : tr('istirahat bervariasi')
}
