import type { Workout, WorkoutExercise, WorkoutSet } from '../types'

/** Set yang dihitung untuk volume dan rekor: selesai, bukan pemanasan, ada repetisinya. */
export const isWorkingSet = (set: WorkoutSet) => set.completed && set.type !== 'pemanasan' && (set.reps ?? 0) > 0

/** Epley. Di atas 12 repetisi perkiraannya tidak andal, jadi diabaikan. */
export function estimate1rm(weightKg: number, reps: number): number | null {
  if (weightKg <= 0 || reps < 1 || reps > 12) return null
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30)
}

export function exerciseVolume(exercise: WorkoutExercise) {
  if (exercise.measure === 'detik') return 0
  return exercise.sets.filter(isWorkingSet).reduce((sum, set) => sum + (set.weightKg ?? 0) * (set.reps ?? 0), 0)
}

export const workoutVolume = (workout: Pick<Workout, 'exercises'>) =>
  workout.exercises.reduce((sum, exercise) => sum + exerciseVolume(exercise), 0)

export const completedSetCount = (workout: Pick<Workout, 'exercises'>) =>
  workout.exercises.reduce((sum, exercise) => sum + exercise.sets.filter((set) => set.completed).length, 0)
