import { describe, expect, it } from 'vitest'
import type { Workout } from '../types'
import { nextReminder } from './streakReminder'

const on = (day: number) => ({ startedAt: new Date(2026, 0, day, 18).toISOString() }) as Workout
const at = (day: number) => new Date(2026, 0, day, 22)

describe('nextReminder', () => {
  it('dipasang di hari ketiga setelah latihan terakhir', () => {
    expect(nextReminder([on(10)], new Date(2026, 0, 10, 20))).toEqual(at(13))
    expect(nextReminder([on(10)], new Date(2026, 0, 12, 8))).toEqual(at(13))
    expect(nextReminder([on(10)], new Date(2026, 0, 13, 8))).toEqual(at(13))
  })
  it('kosong kalau jamnya sudah lewat, streak mati, atau belum pernah latihan', () => {
    expect(nextReminder([on(10)], new Date(2026, 0, 13, 23))).toBeNull()
    expect(nextReminder([on(10)], new Date(2026, 0, 14, 8))).toBeNull()
    expect(nextReminder([], new Date(2026, 0, 14, 8))).toBeNull()
  })
})
