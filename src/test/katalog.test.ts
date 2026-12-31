import { describe, expect, it } from 'vitest'
import { BUILT_IN_EXERCISES } from '../data/exercises'
import { EQUIPMENT, MUSCLES } from '../types'

describe('katalog gerakan', () => {
  it('tiap gerakan punya id unik, otot, alat, dan animasi', () => {
    expect(new Set(BUILT_IN_EXERCISES.map((e) => e.id)).size).toBe(BUILT_IN_EXERCISES.length)
    for (const e of BUILT_IN_EXERCISES) {
      expect(MUSCLES[e.muscle], e.id).toBeTruthy()
      expect(EQUIPMENT[e.equipment], e.id).toBeTruthy()
      expect(e.animationId, e.id).toBeTruthy()
    }
  })
})
