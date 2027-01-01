import { describe, expect, it } from 'vitest'
import { BUILT_IN_EXERCISES } from '../data/exercises'
import { SPLITS, TEMPLATES } from '../data/templates'

describe('split', () => {
  it('semua gerakan ada di daftar latihan', () => {
    const ids = new Set(BUILT_IN_EXERCISES.map((e) => e.id))
    expect(TEMPLATES.flatMap((t) => t.exercises.map((e) => e.exerciseId)).filter((id) => !ids.has(id))).toEqual([])
  })
  it('id dan nama sesi tidak kembar', () => {
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length)
    expect(new Set(TEMPLATES.map((t) => t.name)).size).toBe(TEMPLATES.length)
    expect(SPLITS.map((s) => s.days.length)).toEqual([5, 4, 4, 2, 5, 6, 2])
  })
})
