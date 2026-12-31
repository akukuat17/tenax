import { isMeasurementList, type Measurement } from './measurements'
import { isNative, shareFile } from './native'
import { tr } from './i18n'
import type { Exercise, Measure, Profile, Routine, SetType, Settings, Workout, WorkoutExercise } from '../types'
import { parseCsv, toCsv } from './csv'
import { dayKey } from './dates'
import { createId } from './id'
import { fromKg, toKg } from './units'
import { cleanSettings, MAX_REPS, MAX_WEIGHT_KG, isExerciseList, isRoutineList, isWorkoutList } from './validate'

export interface Backup {
  settings: Partial<Settings>
  profile?: Profile
  customExercises: Exercise[]
  routines: Routine[]
  workouts: Workout[]
  measurements?: Measurement[]
}

export const backupFileName = (kind: 'json' | 'csv', now = new Date()) =>
  `tenax-${kind === 'json' ? 'cadangan' : 'riwayat'}-${dayKey(now)}.${kind}`

export const toJson = (data: Backup, now = new Date()) =>
  JSON.stringify({ app: 'tenax', version: 1, exportedAt: now.toISOString(), data }, null, 2)

export function parseJson(content: string): Backup {
  let file: { app?: unknown; version?: unknown; data?: Record<string, unknown> }
  try {
    file = JSON.parse(content)
  } catch {
    throw new Error(tr('Berkas bukan JSON yang valid.'))
  }
  if (file?.app !== 'tenax' || file.version !== 1 || !file.data) throw new Error(tr('Berkas ini bukan cadangan tenax.'))
  const { settings, profile, customExercises = [], routines = [], workouts = [], measurements = [] } = file.data
  if (!isExerciseList(customExercises) || !isRoutineList(routines) || !isWorkoutList(workouts) || !isMeasurementList(measurements)) {
    throw new Error(tr('Isi cadangan rusak, tidak ada data yang diubah.'))
  }
  const p = profile as Profile | undefined
  const photo = typeof p?.photo === 'string' && p.photo.startsWith('data:image/') && p.photo.length < 500_000 ? p.photo : undefined
  return {
    settings: cleanSettings(settings),
    profile: p && typeof p.name === 'string' && (p.name || photo) ? { name: p.name.slice(0, 40), photo } : undefined,
    customExercises,
    routines,
    workouts,
    measurements,
  }
}

const HEADER = ['ID Sesi', 'Mulai', 'Selesai', 'Nama Sesi', 'Urutan Gerakan', 'Gerakan', 'Ukuran', 'Set', 'Tipe', 'Beban', 'Satuan', 'Repetisi/Detik']

/** Satu baris per set. */
export function historyToCsv(workouts: Workout[], unit: Settings['unit']) {
  const rows = workouts.flatMap((w) =>
    w.exercises.flatMap((e, order) =>
      e.sets.map((s, i) => [
        w.id,
        w.startedAt,
        w.endedAt,
        w.name,
        order + 1,
        e.exerciseName,
        e.measure,
        i + 1,
        s.type,
        s.weightKg === null ? '' : Math.round(fromKg(s.weightKg, unit) * 100) / 100,
        unit,
        s.reps ?? '',
      ]),
    ),
  )
  // BOM supaya Excel membaca huruf non-ASCII dengan benar.
  return '\uFEFF' + toCsv([HEADER, ...rows])
}

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Kebalikan historyToCsv. Gerakan yang namanya belum dikenal dibuat sebagai latihan sendiri. */
export function parseHistoryCsv(content: string, known: Exercise[]): Backup {
  const [header, ...rows] = parseCsv(content)
  if (!header || HEADER.some((name, i) => header[i]?.trim() !== name)) {
    throw new Error(tr('Kolom CSV tidak cocok. Pakai berkas hasil "Ekspor CSV" dari tenax.'))
  }
  const byName = new Map(known.map((e) => [e.name.toLowerCase(), e]))
  const added: Exercise[] = []
  const workouts = new Map<string, Workout>()
  const groups = new Map<string, WorkoutExercise>()

  rows.forEach((row, index) => {
    const [sessionId, start, end, sessionName, order, name, measureText, , type, weight, unit, reps] = row
    const fail = () => new Error(tr('Baris {0} tidak bisa dibaca, tidak ada data yang diubah.', index + 2))
    const number = (value: string | undefined, max: number) => {
      if (!value?.trim()) return null
      const parsed = Number(value.replace(',', '.'))
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > max) throw fail()
      return parsed
    }
    if (!sessionId || !name || Number.isNaN(Date.parse(start)) || Number.isNaN(Date.parse(end))) throw fail()
    if (Date.parse(end) < Date.parse(start)) throw fail()
    if (unit !== 'kg' && unit !== 'lbs') throw fail()
    if (!['pemanasan', 'normal', 'drop', 'gagal'].includes(type)) throw fail()
    const measure: Measure = measureText === 'detik' ? 'detik' : 'repetisi'

    let exercise = byName.get(name.toLowerCase())
    if (!exercise) {
      exercise = {
        id: `sendiri-${slug(name) || createId()}`,
        name,
        muscle: 'seluruh-tubuh',
        secondaryMuscles: [],
        equipment: 'lainnya',
        measure,
        instructions: [],
        commonMistakes: [],
        isCustom: true,
      }
      byName.set(name.toLowerCase(), exercise)
      added.push(exercise)
    }

    let workout = workouts.get(sessionId)
    if (!workout) {
      workout = {
        id: sessionId,
        name: sessionName || tr('Latihan bebas'),
        startedAt: new Date(start).toISOString(),
        endedAt: new Date(end).toISOString(),
        exercises: [],
      }
      workouts.set(sessionId, workout)
    }
    const key = `${sessionId}|${order}|${exercise.id}`
    let group = groups.get(key)
    if (!group) {
      group = { id: `${sessionId}-${workout.exercises.length}`, exerciseId: exercise.id, exerciseName: exercise.name, measure, restSeconds: 90, sets: [] }
      groups.set(key, group)
      workout.exercises.push(group)
    }
    const load = number(weight, unit === 'kg' ? MAX_WEIGHT_KG : fromKg(MAX_WEIGHT_KG, unit))
    group.sets.push({
      id: `${group.id}-${group.sets.length}`,
      type: type as SetType,
      // Dibulatkan supaya bolak-balik kg↔lbs tidak memunculkan rekor semu.
      weightKg: load === null ? null : Math.round(toKg(load, unit) * 100) / 100,
      reps: number(reps, MAX_REPS),
      completed: true,
    })
  })

  if (workouts.size === 0) throw new Error(tr('Berkas CSV tidak berisi latihan.'))
  return { settings: {}, customExercises: added, routines: [], workouts: [...workouts.values()] }
}

/** Benar kalau berkas tersimpan atau dibagikan; salah kalau menu bagikan ditutup. */
export async function download(name: string, content: string, type: string) {
  if (isNative) return shareFile(name, new Blob([content], { type }))
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}
