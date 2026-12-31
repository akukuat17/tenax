import type { Muscle } from '../types'
import type { MuscleSets } from './muscles'

/**
 * Gambar tubuh sederhana buatan sendiri. Tiap path hanya separuh kiri (lebar 100, tinggi 200);
 * separuh kanan digambar dengan mencerminkannya.
 */
export type View = 'depan' | 'belakang'

export const SILHOUETTE = [
  'M50 3C44.5 3 41 7 41 14C41 21 45 25 50 26Z',
  'M50 25L45 24L44 29C38 31 29 31 25 36C21 40 20 48 19 58L15 78L11 98C9 104 8 110 11 112C14 114 16 109 17 104L23 85L29 63L32 55C33 68 36 76 36 84C33 92 32 98 32 106C31 122 33 136 36 146C34 156 34 166 37 178L38 190C34 195 33 198 40 198L45 197L46 186C48 172 49 160 46 148C48 134 49 118 50 107Z',
]

const SHOULDER = 'M35.5 32C28 32 23 37 22 47C27 46.5 32 43 35 38Z'
const UPPER_ARM = 'M23 49C20 54 19 62 20 69C24.5 67 28.5 60 29.5 51C27.5 48 25 47.5 23 49Z'
const FOREARM = 'M19.5 72C16 80 13 90 12 97L16.5 98C20.5 89 24.5 80 25.5 72C23.5 70 21 70 19.5 72Z'
const CALF = 'M37 150C35 158 36 170 39 180L43 180C46 168 47 158 45 150C42 146.500 39 146.500 37 150Z'

export const REGIONS: Record<View, [Muscle, string][]> = {
  depan: [
    ['bahu', SHOULDER],
    ['dada', 'M49 36C43 33.500 37 34 35.500 39C32.500 43 33 49 35.500 52C40 55 46 54.500 49 51.500Z'],
    ['bisep', UPPER_ARM],
    ['lengan-bawah', FOREARM],
    ['perut', 'M49 56C45 56 40 57 39 59C39 69 41 80 43 88C45 93 47 95.500 49 96.500Z'],
    ['paha-depan', 'M37 97C33 107 33.500 124 38 140C41 142.500 44 141.500 45 138.500C48 125 49 112 47.500 105C44 101 40 98 37 97Z'],
    ['betis', CALF],
  ],
  belakang: [
    ['bahu', SHOULDER],
    ['punggung', 'M49 29C46 32 41 34 36.500 36C34 44 34 52 36.500 61C39.500 70 43 78 49 85Z'],
    ['trisep', UPPER_ARM],
    ['lengan-bawah', FOREARM],
    ['bokong', 'M49 89C43 87 36 91 35 99C35 106.500 42 110 49 107Z'],
    ['paha-belakang', 'M35.500 112C34 122 35.500 134 38.500 143C41 145.500 44 144.500 45 141.500C47 132 49 120 48.500 111C44 113.500 39 114 35.500 112Z'],
    ['betis', CALF],
  ],
}

/** 0 = tidak dilatih. Otot dengan set terbanyak berwarna penuh. */
export function intensity(sets: MuscleSets, muscle: Muscle) {
  const max = Math.max(...Object.values(sets))
  const value = Math.max(sets[muscle], sets['seluruh-tubuh'])
  return max > 0 && value > 0 ? 0.35 + 0.65 * Math.min(1, value / max) : 0
}

export function drawBody(
  ctx: CanvasRenderingContext2D,
  { x, y, height, view, sets, accent, base, region }: { x: number; y: number; height: number; view: View; sets: MuscleSets; accent: string; base: string; region: string },
) {
  const scale = height / 200
  for (const mirror of [false, true]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    if (mirror) {
      ctx.translate(100, 0)
      ctx.scale(-1, 1)
    }
    ctx.fillStyle = base
    for (const d of SILHOUETTE) ctx.fill(new Path2D(d))
    ctx.shadowColor = 'transparent'
    for (const [muscle, d] of REGIONS[view]) {
      const strength = intensity(sets, muscle)
      ctx.globalAlpha = strength || 1
      ctx.fillStyle = strength ? accent : region
      ctx.fill(new Path2D(d))
    }
    ctx.restore()
  }
}
