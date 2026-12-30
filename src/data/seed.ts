import { tr } from '../lib/i18n'
import { addDays, startOfDay, startOfWeek } from '../lib/dates'
import type { Category, Exercise, Routine, Workout } from '../types'

export const SEED_PREFIX = 'contoh-'

/** [id latihan, beban awal (kg), kenaikan per minggu (kg), repetisi] */
type Plan = [string, number, number, number]

const PLANS: { key: string; name: string; category: Category; description: string; dayOffset: number; items: Plan[] }[] = [
  {
    key: 'dorong',
    name: tr('Contoh: Dorong'),
    category: 'hipertrofi',
    description: tr('Dada, bahu, dan trisep.'),
    dayOffset: 0,
    items: [
      ['barbell-bench-press', 40, 2.5, 8],
      ['dumbbell-seated-overhead-press', 12, 1, 10],
      ['dumbbell-lateral-raise', 6, 0.5, 12],
      ['cable-rope-pushdown', 17.5, 2.5, 12],
    ],
  },
  {
    key: 'tarik',
    name: tr('Contoh: Tarik'),
    category: 'hipertrofi',
    description: tr('Punggung dan bisep.'),
    dayOffset: 2,
    items: [
      ['barbell-deadlift', 60, 5, 5],
      ['lat-pulldown', 35, 2.5, 10],
      ['machine-seated-cable-row', 35, 2.5, 10],
      ['barbell-curl', 20, 1.25, 10],
    ],
  },
  {
    key: 'kaki',
    name: tr('Contoh: Kaki'),
    category: 'kekuatan',
    description: tr('Paha depan, paha belakang, dan betis.'),
    dayOffset: 4,
    items: [
      ['barbell-squat', 50, 5, 8],
      ['barbell-romanian-deadlift', 45, 2.5, 10],
      ['machine-leg-press', 80, 10, 12],
      ['standing-calf-raise-machine', 40, 5, 15],
    ],
  },
]

const WEEKS = 4
const REST = 90

export function createSeed(exercises: Exercise[], now = new Date()) {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  const createdAt = addDays(startOfDay(now), -WEEKS * 7).toISOString()

  const routines: Routine[] = PLANS.map((plan) => ({
    id: `${SEED_PREFIX}rutinitas-${plan.key}`,
    name: plan.name,
    category: plan.category,
    description: plan.description,
    createdAt,
    updatedAt: createdAt,
    exercises: plan.items.map(([exerciseId, , , reps], i) => ({
      id: `${SEED_PREFIX}${plan.key}-${i}`,
      exerciseId,
      targetSets: 3,
      targetReps: reps,
      restSeconds: REST,
    })),
  }))

  // Empat minggu penuh sebelum minggu ini (Senin, Rabu, Jumat), jadi tidak ada latihan di masa depan.
  const first = addDays(startOfWeek(now), -WEEKS * 7)
  const workouts: Workout[] = []
  // Ditambah hari latihan minggu ini yang sudah lewat, supaya ringkasan mingguan terisi.
  for (let week = 0; week <= WEEKS; week++) {
    for (const plan of PLANS) {
      const day = addDays(first, week * 7 + plan.dayOffset)
      if (day >= startOfDay(now)) continue
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 18, 0)
      const id = `${SEED_PREFIX}${plan.key}-m${week + 1}`
      workouts.push({
        id,
        name: plan.name,
        routineId: `${SEED_PREFIX}rutinitas-${plan.key}`,
        startedAt: start.toISOString(),
        endedAt: new Date(start.getTime() + (52 + week * 2 + plan.dayOffset) * 60000).toISOString(),
        exercises: plan.items.map(([exerciseId, base, step, reps], i) => {
          // Gerakan utama naik tiap minggu; lainnya sesekali, supaya rekor di data contoh tidak berlebihan.
          const weight = base + step * (i === 0 ? week : Math.floor((week + i) / 4))
          return {
            id: `${id}-${i}`,
            exerciseId,
            exerciseName: byId.get(exerciseId)?.name ?? exerciseId,
            measure: 'repetisi',
            targetReps: reps,
            restSeconds: REST,
            sets: [
              { id: `${id}-${i}-p`, type: 'pemanasan', weightKg: Math.round(weight * 0.6 * 2) / 2, reps, completed: true },
              ...[0, 0, -1].map((delta, n) => ({
                id: `${id}-${i}-${n}`,
                type: 'normal' as const,
                weightKg: weight,
                reps: reps + delta,
                completed: true,
              })),
            ],
          }
        }),
      })
    }
  }
  return { routines, workouts }
}
