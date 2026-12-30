import type { SetType, Workout } from '../types'

/** Latihan satu gerakan untuk tes. Tiap set: [beban, repetisi, tipe]. */
export function workout(id: string, startedAt: string, sets: [number, number, SetType?][]): Workout {
  return {
    id,
    name: 'Uji',
    startedAt,
    endedAt: new Date(Date.parse(startedAt) + 3_600_000).toISOString(),
    exercises: [
      {
        id: `${id}-e`,
        exerciseId: 'squat',
        exerciseName: 'Squat',
        measure: 'repetisi',
        restSeconds: 90,
        sets: sets.map(([weightKg, reps, type = 'normal'], i) => ({ id: `${id}-s${i}`, type, weightKg, reps, completed: true })),
      },
    ],
  }
}
