import { completedSetCount, workoutVolume } from '../../lib/stats'
import { minutesOf } from '../../lib/time'
import type { Workout } from '../../types'

export const totals = (workouts: Workout[]) => ({
  count: workouts.length,
  minutes: workouts.reduce((sum, w) => sum + minutesOf(w.startedAt, w.endedAt), 0),
  volume: workouts.reduce((sum, w) => sum + workoutVolume(w), 0),
  sets: workouts.reduce((sum, w) => sum + completedSetCount(w), 0),
})

export function exerciseCounts(workouts: Workout[]) {
  const found = new Map<string, { id: string; name: string; count: number }>()
  for (const workout of workouts) {
    for (const id of new Set(workout.exercises.map((e) => e.exerciseId))) {
      const entry = found.get(id) ?? { id, name: workout.exercises.find((e) => e.exerciseId === id)!.exerciseName, count: 0 }
      entry.count++
      found.set(id, entry)
    }
  }
  return [...found.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}
