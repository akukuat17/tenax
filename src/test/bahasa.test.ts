import { describe, expect, it } from 'vitest'
import { EN } from '../data/en'
import { BUILT_IN_EXERCISES } from '../data/exercises'
import { INSTRUCTIONS_EN } from '../data/instructions.en'

const sources = import.meta.glob('../**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

describe('terjemahan', () => {
  it('setiap teks yang dipakai punya versi Inggris', () => {
    const keys = Object.values(sources).flatMap((code) =>
      [...code.matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\(.)/g, '$1')),
    )
    expect(keys.length).toBeGreaterThan(400)
    expect([...new Set(keys)].filter((key) => !(key in EN))).toEqual([])
  })
  it('setiap latihan bawaan punya instruksi Inggris', () => {
    expect(BUILT_IN_EXERCISES.filter((e) => e.instructions.length && !INSTRUCTIONS_EN[e.id]).map((e) => e.id)).toEqual([])
  })
})
