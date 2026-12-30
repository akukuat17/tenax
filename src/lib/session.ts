import { tr } from './i18n'
import type { ActiveSession, Exercise, Routine, Workout, WorkoutExercise, WorkoutSet } from '../types'
import { createId } from './id'

export const newSet = (type: WorkoutSet['type'] = 'normal'): WorkoutSet => ({
  id: createId(),
  type,
  weightKg: null,
  reps: null,
  completed: false,
})

export const newWorkoutExercise = (
  exercise: Exercise,
  restSeconds: number,
  sets = 3,
  targetReps?: number,
): WorkoutExercise => ({
  id: createId(),
  exerciseId: exercise.id,
  exerciseName: exercise.name,
  measure: exercise.measure,
  targetReps,
  restSeconds,
  sets: Array.from({ length: sets }, () => newSet()),
})

export function createSession(routine: Routine | null, exercises: Exercise[]): ActiveSession {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  return {
    id: createId(),
    name: routine?.name ?? tr('Latihan bebas'),
    routineId: routine?.id,
    startedAt: new Date().toISOString(),
    exercises: (routine?.exercises ?? []).flatMap((item) => {
      const exercise = byId.get(item.exerciseId)
      return exercise ? [newWorkoutExercise(exercise, item.restSeconds, item.targetSets, item.targetReps)] : []
    }),
    restTimer: null,
  }
}

/** Hanya set yang dicentang yang disimpan ke riwayat. */
export function finishSession({ restTimer: _timer, ...session }: ActiveSession): Workout {
  return {
    ...session,
    name: session.name.trim() || tr('Latihan bebas'),
    endedAt: new Date().toISOString(),
    exercises: session.exercises
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.completed) }))
      .filter((e) => e.sets.length > 0),
  }
}

/** Set dari sesi terakhir yang memuat gerakan ini. */
export function previousSets(history: Workout[], exerciseId: string): WorkoutSet[] {
  const latest = history
    .filter((w) => w.exercises.some((e) => e.exerciseId === exerciseId))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0]
  return latest?.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets) ?? []
}

/** Pemanasan dipasangkan dengan pemanasan, set kerja dengan set kerja, menurut urutannya. */
export function matchPrevious(sets: WorkoutSet[], previous: WorkoutSet[]): (WorkoutSet | undefined)[] {
  const warm = previous.filter((s) => s.type === 'pemanasan')
  const work = previous.filter((s) => s.type !== 'pemanasan')
  let w = 0
  let k = 0
  return sets.map((s) => (s.type === 'pemanasan' ? warm[w++] : work[k++]))
}
