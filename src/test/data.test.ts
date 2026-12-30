import { beforeEach, describe, expect, it, vi } from 'vitest'
import { historyToCsv, parseHistoryCsv, parseJson, toJson } from '../lib/backup'
import { storage } from '../storage/adapter'
import { isWorkout } from '../lib/validate'
import { workout } from './factory'

const sample = workout('a', '2026-01-05T10:00:00.000Z', [[100, 5]])
const backup = { settings: {}, customExercises: [], routines: [], workouts: [sample] }

describe('impor dan ekspor', () => {
  it('JSON bolak-balik tanpa perubahan', () => {
    expect(parseJson(toJson(backup)).workouts).toEqual([sample])
  })
  it('CSV bolak-balik mempertahankan beban dalam lbs', () => {
    const [restored] = parseHistoryCsv(historyToCsv([sample], 'lbs'), []).workouts
    expect(restored.exercises[0].sets[0].weightKg).toBeCloseTo(100, 1)
  })
  it.each([
    ['beban mustahil', ',100,kg,', ',1000000,kg,'],
    ['repetisi mustahil', ',kg,5', ',kg,99999'],
    ['selesai sebelum mulai', '2026-01-05T11:00:00.000Z', '2025-01-05T11:00:00.000Z'],
  ])('menolak CSV dengan %s', (_, from, to) => {
    const csv = historyToCsv([sample], 'kg')
    expect(csv).toContain(from)
    expect(() => parseHistoryCsv(csv.replace(from, to), [])).toThrow()
  })
  it('menolak JSON dengan isi rusak', () => {
    expect(() => parseJson(toJson({ ...backup, workouts: [{ id: 'x' } as never] }))).toThrow('rusak')
  })
})

describe('penyimpanan', () => {
  const values: Record<string, string> = {}
  const isList = (v: unknown): v is unknown[] => Array.isArray(v) && v.every(isWorkout)

  beforeEach(() => {
    for (const key of Object.keys(values)) delete values[key]
    const fake = {
      getItem: (k: string) => values[k] ?? null,
      setItem: (k: string, v: string) => void (values[k] = v),
      removeItem: (k: string) => void delete values[k],
    }
    // Object.keys(localStorage) harus mengembalikan kunci datanya, seperti di peramban.
    vi.stubGlobal(
      'localStorage',
      new Proxy(fake, {
        ownKeys: () => Object.keys(values),
        getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
      }),
    )
  })

  it('menyalin data rusak sebelum membersihkannya', () => {
    values['tenax:riwayat'] = '{bukan json'
    expect(storage.read('tenax:riwayat', isList, [])).toEqual([])
    expect(Object.entries(storage.dump()).find(([k]) => k.startsWith('tenax:rusak:'))?.[1]).toBe('{bukan json')
    expect(values['tenax:riwayat']).toBe('[]')
  })
})
