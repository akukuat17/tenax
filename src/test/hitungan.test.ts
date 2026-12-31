import { describe, expect, it } from 'vitest'
import { compareVolume } from '../lib/comparison'
import { dayStreak, streakAtRisk } from '../lib/streak'
import { allRecords, recordsIn } from '../lib/records'
import { needsBackup } from '../lib/reminder'
import { estimate1rm, workoutVolume } from '../lib/stats'
import type { Settings } from '../types'
import { workout } from './factory'

describe('volume dan 1RM', () => {
  it('tidak menghitung set pemanasan', () => {
    expect(workoutVolume(workout('a', '2026-01-05T10:00:00Z', [[20, 10, 'pemanasan'], [100, 5]]))).toBe(500)
  })
  it('memakai rumus Epley hanya untuk 1–12 repetisi', () => {
    expect(estimate1rm(100, 1)).toBe(100)
    expect(estimate1rm(60, 6)).toBeCloseTo(72)
    expect(estimate1rm(60, 13)).toBeNull()
  })
})

describe('rekor', () => {
  const first = workout('a', '2026-01-05T10:00:00Z', [[50, 8]])
  const second = workout('b', '2026-01-12T10:00:00Z', [[60, 8]])

  it('menjadikan sesi pertama sebagai patokan', () => {
    expect(recordsIn(first, [first, second])).toEqual([])
  })
  it('mencatat kenaikan beban beserta nilai lamanya', () => {
    const beban = recordsIn(second, [first, second]).find((r) => r.kind === 'beban')
    expect(beban).toMatchObject({ value: 60, previousValue: 50 })
    expect(allRecords([second, first])).toEqual(recordsIn(second, [first, second]))
  })
})

describe('streak harian', () => {
  const now = new Date('2026-01-21T12:00:00')
  const on = (...dates: string[]) => dates.map((d, i) => workout(String(i), `${d}T10:00:00`, [[1, 1]]))
  it('sampai dua hari rest tidak memutus', () => {
    expect(dayStreak(on('2026-01-21'), now)).toEqual({ count: 1, status: 'menyala', rested: 0 })
    expect(dayStreak(on('2026-01-17', '2026-01-19'), now)).toEqual({ count: 2, status: 'rest', rested: 2 })
    expect(dayStreak(on('2026-01-18', '2026-01-21'), now).count).toBe(2)
  })
  it('tiga hari kosong berturut-turut memutus', () => {
    expect(dayStreak(on('2026-01-17'), now)).toEqual({ count: 0, status: 'mati', rested: 0 })
    expect(dayStreak(on('2026-01-17', '2026-01-21'), now).count).toBe(1)
  })
  it('memperingatkan mulai jam 10 malam di kesempatan terakhir saja', () => {
    const late = new Date('2026-01-21T22:00:00')
    expect(streakAtRisk(on('2026-01-18'), new Date('2026-01-21T21:59:00'))).toBe(false)
    expect(streakAtRisk(on('2026-01-18'), late)).toBe(true)
    expect(streakAtRisk(on('2026-01-19'), late)).toBe(false)
    expect(streakAtRisk(on('2026-01-21'), late)).toBe(false)
    expect(streakAtRisk([], late)).toBe(false)
  })
})

describe('perbandingan benda', () => {
  it.each([
    [49.5, undefined],
    [50, '1 anjing besar'],
    [2400, '2,4× mobil kecil'],
    [200_000, '1 kapal feri kecil'],
  ])('%s kg', (volume, label) => {
    expect(compareVolume(volume)?.label).toBe(label)
  })
})

describe('pengingat cadangan', () => {
  const now = Date.parse('2026-03-01T00:00:00Z')
  const own = Array.from({ length: 5 }, (_, i) => workout(`w${i}`, `2026-02-0${i + 1}T10:00:00Z`, [[1, 1]]))
  const settings = (patch: Partial<Settings> = {}): Settings => ({ unit: 'kg', theme: 'gelap', defaultRestSeconds: 90, weeklyGoal: 4, keepAwake: true, language: 'id', accent: '#f97316', iconColor: '', background: 'netral', figure: 'male', appIcon: 'barbel', streakReminder: true, tutorialSeen: false, ...patch })

  it('muncul setelah lima latihan yang belum dicadangkan', () => {
    expect(needsBackup(own.slice(1), settings(), now)).toBe(false)
    expect(needsBackup(own, settings(), now)).toBe(true)
  })
  it('diam setelah dicadangkan atau ditunda', () => {
    expect(needsBackup(own, settings({ lastBackupAt: '2026-02-20T00:00:00Z' }), now)).toBe(false)
    expect(needsBackup(own, settings({ backupSnoozedAt: '2026-02-27T00:00:00Z' }), now)).toBe(false)
  })
  it('muncul lagi setelah 30 hari kalau ada latihan baru', () => {
    expect(needsBackup(own, settings({ lastBackupAt: '2026-01-15T00:00:00Z' }), now)).toBe(true)
  })
})
