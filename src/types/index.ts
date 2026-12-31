import { tr } from '../lib/i18n'
export type ID = string

export const MUSCLES = {
  dada: tr('Dada'),
  punggung: tr('Punggung'),
  bahu: tr('Bahu'),
  bisep: tr('Bisep'),
  trisep: tr('Trisep'),
  'lengan-bawah': tr('Lengan bawah'),
  perut: tr('Perut'),
  'paha-depan': tr('Paha depan'),
  'paha-belakang': tr('Paha belakang'),
  bokong: tr('Bokong'),
  betis: tr('Betis'),
  'seluruh-tubuh': tr('Seluruh tubuh'),
}

export const EQUIPMENT = {
  barbel: tr('Barbell'),
  dumbel: tr('Dumbbell'),
  mesin: tr('Mesin'),
  kabel: tr('Kabel'),
  'berat-badan': tr('Berat badan'),
  kettlebell: tr('Kettlebell'),
  lainnya: tr('Lainnya'),
}

export type Muscle = keyof typeof MUSCLES
export type Equipment = keyof typeof EQUIPMENT
export type Measure = 'repetisi' | 'detik'
export type SetType = 'pemanasan' | 'normal' | 'drop' | 'gagal'

export interface Exercise {
  id: ID
  name: string
  muscle: Muscle
  secondaryMuscles: Muscle[]
  equipment: Equipment
  measure: Measure
  instructions: string[]
  commonMistakes: { id: string; region: string; label: string }[]
  animationId?: string
  /** Kekuatan sorotan tiap otot pada animasi, urut sesuai berkas gerakan. */
  animationShares?: number[]
  isCustom: boolean
}

export const CATEGORIES = { kekuatan: tr('Kekuatan'), hipertrofi: tr('Hipertrofi'), 'daya-tahan': tr('Daya tahan'), peregangan: tr('Peregangan') }
export type Category = keyof typeof CATEGORIES

export interface Routine {
  id: ID
  name: string
  category?: Category
  description?: string
  exercises: RoutineExercise[]
  createdAt: string
  updatedAt: string
}

export interface RoutineExercise {
  id: ID
  exerciseId: ID
  targetSets: number
  targetReps: number
  /** Batas atas rentang, misalnya 6–10. Kosong berarti satu angka. */
  targetRepsMax?: number
  restSeconds: number
}

export interface WorkoutSet {
  id: ID
  type: SetType
  weightKg: number | null
  reps: number | null
  completed: boolean
}

export interface WorkoutExercise {
  id: ID
  exerciseId: ID
  exerciseName: string
  measure: Measure
  targetReps?: number
  restSeconds: number
  sets: WorkoutSet[]
}

export interface Workout {
  id: ID
  name: string
  routineId?: ID
  startedAt: string
  endedAt: string
  exercises: WorkoutExercise[]
  note?: string
}

export interface ActiveSession extends Omit<Workout, 'endedAt'> {
  restTimer: { endsAt: number; totalSeconds: number } | null
}

export interface PersonalRecord {
  exerciseId: ID
  kind: 'beban' | '1rm' | 'volume'
  value: number
  previousValue: number | null
  workoutId: ID
  achievedAt: string
}

export interface Settings {
  unit: 'kg' | 'lbs'
  /** Model tubuh 3D pada animasi, peta otot, dan kartu bagikan. */
  figure: 'male' | 'female'
  appIcon: 'barbel' | 'panah'
  /** Peringatan streak jam 10 malam. */
  streakReminder: boolean
  tutorialSeen: boolean
  theme: 'gelap' | 'terang'
  /** Hex, mis. "#f97316". */
  accent: string
  /** Hex, atau '' untuk mengikuti bawaan. */
  iconColor: string
  background: 'netral' | 'biru' | 'hijau' | 'ungu' | 'merah-muda'
  defaultRestSeconds: number
  weeklyGoal: number
  notificationsSeenAt?: string
  keepAwake: boolean
  language: 'id' | 'en'
  lastBackupAt?: string
  backupSnoozedAt?: string
}

export interface Profile {
  name: string
  photo?: string
}

export interface ComparisonItem {
  id: string
  name: string
  weightKg: number
  illustration: string
}

/** Rutinitas bawaan untuk kartu rekomendasi; bisa langsung dimulai tanpa disimpan. */
export interface RoutineTemplate extends Routine {
  level: 'pemula' | 'menengah'
  minutes: number
}
