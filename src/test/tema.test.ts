import { describe, expect, it } from 'vitest'
import { contrast, readable, SWATCHES, textOn, tintSvg } from '../lib/theme'

describe('tema', () => {
  const colors = [...SWATCHES.map((s) => s.value), '#000000', '#ffffff', '#111111', '#fafafa']
  it('teks aksen selalu terbaca di latar terang dan gelap', () => {
    for (const color of colors)
      for (const behind of ['#eef2f6', '#22252b']) expect(contrast(readable(color, behind, 4.5), behind)).toBeGreaterThanOrEqual(4.5)
  })
  it('teks di atas tombol selalu terbaca', () => {
    for (const color of colors) expect(contrast(textOn(color), color)).toBeGreaterThanOrEqual(4.2)
  })
  it('ilustrasi ikut warna aksen', () => {
    expect(tintSvg('<rect fill="#f97316"/><rect fill="#431407"/>', '#3b82f6')).not.toMatch(/f97316|431407/)
  })
})
