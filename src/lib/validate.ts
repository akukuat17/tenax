/** Pemeriksaan bentuk data, dipakai saat membaca penyimpanan dan mengimpor berkas. */
import { CATEGORIES, EQUIPMENT, MUSCLES, type Exercise, type Routine, type ActiveSession, type Settings, type Workout } from '../types'

type Check = (value: unknown) => boolean

const text: Check = (v) => typeof v === 'string'
const id: Check = (v) => typeof v === 'string' && v.length > 0
const date: Check = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v))
const amount: Check = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0
const flag: Check = (v) => typeof v === 'boolean'
const optional = (check: Check): Check => (v) => v === undefined || check(v)
const nullable = (check: Check): Check => (v) => v === null || check(v)
const oneOf = (...options: string[]): Check => (v) => typeof v === 'string' && options.includes(v)
const list = (check: Check): Check => (v) => Array.isArray(v) && v.every(check)
const shape = (fields: Record<string, Check>): Check => (v) =>
  typeof v === 'object' && v !== null && Object.entries(fields).every(([key, check]) => check((v as Record<string, unknown>)[key]))

const measure = oneOf('repetisi', 'detik')
const muscle = oneOf(...Object.keys(MUSCLES))

const sessionFields = {
  id,
  name: text,
  routineId: optional(text),
  note: optional(text),
  startedAt: date,
  exercises: list(
    shape({
      id,
      exerciseId: id,
      exerciseName: text,
      measure,
      targetReps: optional(amount),
      restSeconds: amount,
      sets: list(
        shape({ id, type: oneOf('pemanasan', 'normal', 'drop', 'gagal'), weightKg: nullable(amount), reps: nullable(amount), completed: flag }),
      ),
    }),
  ),
}

const workout = shape({ ...sessionFields, endedAt: date })
const activeSession = shape({ ...sessionFields, restTimer: nullable(shape({ endsAt: amount, totalSeconds: amount })) })

const routine = shape({
  id,
  name: text,
  category: optional(oneOf(...Object.keys(CATEGORIES))),
  description: optional(text),
  createdAt: text,
  updatedAt: text,
  exercises: list(shape({ id, exerciseId: id, targetSets: amount, targetReps: amount, targetRepsMax: optional(amount), restSeconds: amount })),
})

const exercise = shape({
  id,
  name: text,
  muscle,
  secondaryMuscles: list(muscle),
  equipment: oneOf(...Object.keys(EQUIPMENT)),
  measure,
  instructions: list(text),
  commonMistakes: list(shape({ id: text, region: text, label: text })),
  animationId: optional(text),
  animationShares: optional(list(amount)),
  isCustom: flag,
})

export const isWorkout = workout as (v: unknown) => v is Workout
export const isActiveSession = activeSession as (v: unknown) => v is ActiveSession
export const isRoutine = routine as (v: unknown) => v is Routine
export const isExercise = exercise as (v: unknown) => v is Exercise

/** Batas untuk berkas impor. Sama dengan angka terbesar yang bisa diketik di aplikasi. */
export const MAX_WEIGHT_KG = 10_000
export const MAX_REPS = 999

export const isPlausibleWorkout = (w: Workout) =>
  Date.parse(w.endedAt) >= Date.parse(w.startedAt) &&
  w.exercises.every((e) => e.sets.every((s) => (s.weightKg ?? 0) <= MAX_WEIGHT_KG && (s.reps ?? 0) <= MAX_REPS))

export const isWorkoutList = list((v) => workout(v) && isPlausibleWorkout(v as Workout)) as (v: unknown) => v is Workout[]
export const isRoutineList = list(routine) as (v: unknown) => v is Routine[]
export const isExerciseList = list(exercise) as (v: unknown) => v is Exercise[]

/** Hanya setelan yang nilainya masuk akal yang diambil. */
const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

export function cleanSettings(value: unknown): Partial<Settings> {
  if (typeof value !== 'object' || value === null) return {}
  const v = value as Record<string, unknown>
  const whole = (n: unknown, min: number, max: number): n is number => Number.isInteger(n) && (n as number) >= min && (n as number) <= max
  return {
    ...(v.unit === 'kg' || v.unit === 'lbs' ? { unit: v.unit } : {}),
    ...(v.theme === 'gelap' || v.theme === 'terang' ? { theme: v.theme } : {}),
    ...(isHex(v.accent) ? { accent: v.accent } : {}),
    ...(typeof v.streakReminder === 'boolean' ? { streakReminder: v.streakReminder } : {}),
    ...(typeof v.tutorialSeen === 'boolean' ? { tutorialSeen: v.tutorialSeen } : {}),
    ...(v.appIcon === 'barbel' || v.appIcon === 'panah' ? { appIcon: v.appIcon } : {}),
    ...(v.figure === 'male' || v.figure === 'female' ? { figure: v.figure } : {}),
    ...(v.iconColor === '' || isHex(v.iconColor) ? { iconColor: v.iconColor } : {}),
    ...(['netral', 'biru', 'hijau', 'ungu', 'merah-muda'].includes(v.background as string) ? { background: v.background as Settings['background'] } : {}),
    ...(typeof v.keepAwake === 'boolean' ? { keepAwake: v.keepAwake } : {}),
    ...(v.language === 'id' || v.language === 'en' ? { language: v.language } : {}),
    ...(whole(v.defaultRestSeconds, 0, 600) ? { defaultRestSeconds: v.defaultRestSeconds } : {}),
    ...(whole(v.weeklyGoal, 1, 14) ? { weeklyGoal: v.weeklyGoal } : {}),
  }
}
