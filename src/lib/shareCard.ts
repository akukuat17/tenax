import { CENTERED, placePhoto, type PhotoFit } from './photoFit'
import { DEFAULT_ACCENT, readable, textOn } from './theme'
import { tr } from './i18n'
import { drawBody } from './bodyMap'
import type { MuscleSets } from './muscles'
/** Menggambar kartu bagikan di canvas. Semua diproses di perangkat. */
export const RATIOS = { '9:16': [1080, 1920], '1:1': [1080, 1080] } as const
export type Ratio = keyof typeof RATIOS
export type CardStyle = 'gelap' | 'terang' | 'bening'

export const TEMPLATES_CARD = ['ringkasan', 'tubuh', 'daftar', 'angka', 'radar', 'total', 'tumpuk'] as const
/** Angka berarti kartu rekor ke-n. */
export type CardKind = (typeof TEMPLATES_CARD)[number] | number

export interface CardData {
  title: string
  date: string
  subtitle: string
  volume: string
  unit: string
  duration: string
  sets: number
  records: number
  exercises: { name: string; sets: number; record: boolean }[]
  profileName: string
  comparison?: { label: string; image: CanvasImageSource | null }
  avatar?: CanvasImageSource | null
  personalBests: { exercise: string; kind: string; value: string; gain: string }[]
  muscles: MuscleSets
  /** Gambar model 3D; selama belum ada, dipakai gambar datar. */
  body?: { depan: CanvasImageSource; belakang: CanvasImageSource } | null
  /** Jumlah set per kelompok otot, untuk grafik radar. */
  groups: { label: string; value: number }[]
}

/** Letak hasil latihan: geseran (bagian dari lebar/tinggi) dan skala. */
export interface CardPlace { x: number; y: number; scale: number }
export const PLACE_CENTER: CardPlace = { x: 0, y: 0, scale: 1 }

export interface CardOptions {
  place?: CardPlace
  ratio: Ratio
  style: CardStyle
  photo?: ImageBitmap | null
  photoFit?: PhotoFit
  accent?: string
  kind?: CardKind
}

export const FONT = '"Plus Jakarta Sans Variable", system-ui, sans-serif'
const PAD = 90

const palettes = (accent: string) => ({
  gelap: { bg: '#111315', ink: '#ffffff', muted: '#94a3b8', line: 'rgba(255,255,255,0.14)', accent: readable(accent, '#111315', 4.5), scrim: 'rgba(10,11,13,0.62)' },
  terang: { bg: '#ffffff', ink: '#0f172a', muted: '#526073', line: 'rgba(15,23,42,0.14)', accent: readable(accent, '#ffffff', 4.5), scrim: 'rgba(255,255,255,0.78)' },
  bening: { bg: null, ink: '#ffffff', muted: '#e2e8f0', line: 'rgba(255,255,255,0.45)', accent, scrim: null },
})

export function drawCard(canvas: HTMLCanvasElement, data: CardData, { ratio, style, photo, photoFit = CENTERED, place = PLACE_CENTER, accent = DEFAULT_ACCENT, kind = 'ringkasan' }: CardOptions) {
  const [width, height] = RATIOS[ratio]
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const color = palettes(accent)[style]
  const tall = ratio === '9:16'
  const inner = width - PAD * 2

  ctx.clearRect(0, 0, width, height)
  if (color.bg) {
    ctx.fillStyle = color.bg
    ctx.fillRect(0, 0, width, height)
  }
  if (photo) {
    const p = placePhoto(photo.width, photo.height, width, height, photoFit)
    ctx.drawImage(photo, p.left, p.top, p.width, p.height)
  }
  const moved = place.x !== 0 || place.y !== 0 || place.scale !== 1
  if (photo && color.scrim && !moved) {
    ctx.fillStyle = color.scrim
    ctx.fillRect(0, 0, width, height)
  }
  // Latar tetap; hanya hasil latihan yang digeser dan diskalakan.
  ctx.save()
  ctx.translate(width * (0.5 + place.x), height * (0.5 + place.y))
  ctx.scale(place.scale, place.scale)
  ctx.translate(-width / 2, -height / 2)
  if (photo && color.scrim && moved) {
    // Setelah dipindah, peredup menjadi panel yang ikut bersama tulisannya.
    ctx.fillStyle = color.scrim
    ctx.beginPath()
    ctx.roundRect(0, 0, width, height, 64)
    ctx.fill()
  }
  if (style === 'bening') {
    ctx.shadowColor = 'rgba(0,0,0,0.65)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 2
  }

  const font = (size: number, weight = 700) => {
    ctx.font = `${weight} ${size}px ${FONT}`
  }
  /** Memotong teks dengan elipsis supaya tidak melewati lebar. */
  const clip = (value: string, max: number) => {
    if (ctx.measureText(value).width <= max) return value
    let cut = value
    while (cut && ctx.measureText(`${cut}…`).width > max) cut = cut.slice(0, -1)
    return `${cut.trimEnd()}…`
  }
  const text = (value: string, x: number, y: number, fill: string, align: CanvasTextAlign = 'left') => {
    ctx.fillStyle = fill
    ctx.textAlign = align
    ctx.fillText(value, x, y)
  }
  const wrap = (value: string, max: number, lines: number) => {
    const out: string[] = []
    let current = ''
    for (const word of value.split(/\s+/)) {
      const next = current ? `${current} ${word}` : word
      if (ctx.measureText(next).width <= max || !current) current = next
      else {
        out.push(current)
        current = word
      }
    }
    out.push(current)
    if (out.length > lines) out.splice(lines - 1, out.length, out.slice(lines - 1).join(' '))
    return out.map((line) => clip(line, max))
  }
  /** Mengecilkan huruf sampai muat, untuk angka besar. */
  const fit = (value: string, size: number, max: number) => {
    font(size, 800)
    while (size > 40 && ctx.measureText(value).width > max) font((size -= 4), 800)
    return size
  }

  // Kepala
  ctx.letterSpacing = '6px'
  font(38, 800)
  text('TENAX', PAD, PAD + 36, color.accent)
  ctx.letterSpacing = '0px'
  font(34, 600)
  text(data.date, width - PAD, PAD + 36, color.muted, 'right')

  // Kaki
  const footer = height - PAD
  let nameX = PAD
  if (data.profileName || data.avatar) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(PAD + 34, footer - 22, 34, 0, Math.PI * 2)
    ctx.fillStyle = accent
    ctx.fill()
    if (data.avatar) {
      ctx.clip()
      ctx.drawImage(data.avatar, PAD, footer - 56, 68, 68)
    } else {
      font(32, 800)
      text(data.profileName.charAt(0).toUpperCase(), PAD + 34, footer - 11, textOn(accent), 'center')
    }
    ctx.restore()
    nameX = PAD + 90
  }
  font(34, 700)
  text(clip(data.profileName, inner - 300), nameX, footer - 10, color.ink)
  font(32, 600)
  text('tenax', width - PAD, footer - 10, color.muted, 'right')

  const top = PAD + 100
  const bottom = footer - 100
  const center = (top + bottom) / 2
  const stats: [string, string][] = [
    [tr('Durasi'), data.duration],
    [tr('Total Volume'), `${data.volume} ${data.unit}`],
    [tr('Set'), String(data.sets)],
    [tr('PR Baru'), String(data.records)],
  ]
  const heading = (y: number, align: CanvasTextAlign = 'left') => {
    font(tall ? 90 : 64, 800)
    text(clip(data.title, inner), align === 'center' ? width / 2 : PAD, y, color.ink, align)
  }
  /** Label di atas angka, berjajar selebar kartu. */
  const statRow = (items: [string, string][], y: number) =>
    items.forEach(([label, value], i) => {
      const x = PAD + (inner / items.length) * (i + 0.5)
      font(30, 600)
      text(label, x, y, color.muted, 'center')
      fit(value, 50, inner / items.length - 20)
      text(value, x, y + 62, color.ink, 'center')
    })
  const exerciseList = (y: number, max: number, until: number) => {
    const row = tall ? 78 : 58
    const room = Math.max(1, Math.floor((until - y) / row) + 1)
    const shown = data.exercises.length > room ? data.exercises.slice(0, room - 1) : data.exercises
    shown.forEach((exercise, i) => {
      font(tall ? 40 : 32, 800)
      text(`${exercise.sets}×`, PAD, y + i * row, color.accent)
      font(tall ? 40 : 32, 600)
      text(clip(exercise.name, max - 90), PAD + 90, y + i * row, color.ink)
    })
    if (shown.length < data.exercises.length) {
      font(tall ? 34 : 28, 600)
      text(tr('+{0} gerakan lainnya', data.exercises.length - shown.length), PAD, y + shown.length * row, color.muted)
    }
  }
  const body = (view: 'depan' | 'belakang', x: number, y: number, size: number) => {
    if (data.body) return ctx.drawImage(data.body[view], x, y, size / 2, size)
    drawBody(ctx, {
      x, y, height: size, view, sets: data.muscles, accent,
      base: style === 'terang' ? '#e2e8f0' : '#3a3f48',
      region: style === 'terang' ? '#94a3b8' : '#8b919c',
    })
  }

  if (typeof kind === 'number') {
    const record = data.personalBests[kind]
    if (!record) return ctx.restore()
    ctx.letterSpacing = '4px'
    font(40, 800)
    text(tr('REKOR PRIBADI BARU'), width / 2, center - 250, color.accent, 'center')
    ctx.letterSpacing = '0px'
    font(70, 800)
    wrap(record.exercise, inner, 2).forEach((line, i) => text(line, width / 2, center - 140 + i * 84, color.ink, 'center'))
    fit(record.value, 210, inner)
    text(record.value, width / 2, center + 170, color.ink, 'center')
    font(40, 600)
    text(record.kind, width / 2, center + 250, color.muted, 'center')
    font(52, 800)
    text(record.gain, width / 2, center + 340, color.accent, 'center')
    return ctx.restore()
  }

  if (kind === 'ringkasan') {
    const y = tall ? center - 480 : top + 60
    heading(y)
    statRow([stats[0], stats[1], stats[3]], y + (tall ? 130 : 90))
    exerciseList(y + (tall ? 320 : 240), inner, bottom)
  } else if (kind === 'daftar') {
    const size = tall ? 400 : 270
    const x = width - PAD - size / 2
    const y = tall ? center - 420 : top + 60
    heading(y)
    exerciseList(y + 110, inner - size / 2 - 20, bottom)
    body('depan', x, y + 60, size)
    if (y + 80 + size * 2 <= bottom + 40) body('belakang', x, y + 80 + size, size)
  } else if (kind === 'tubuh') {
    const size = tall ? 760 : 420
    const y = center - (size + 260) / 2
    heading(y + 40, 'center')
    body('depan', width / 2 - size / 2 - 20, y + 90, size)
    body('belakang', width / 2 + 20, y + 90, size)
    statRow([stats[0], stats[1], stats[3]], y + size + 170)
  } else if (kind === 'angka') {
    const gap = tall ? 300 : 210
    const y = center - gap
    heading(y)
    const cells: [string, string][] = [stats[0], stats[1], [tr('Gerakan'), String(data.exercises.length)], stats[3]]
    cells.forEach(([label, value], i) => {
      const x = PAD + (i % 2) * (inner / 2)
      const line = y + 170 + Math.floor(i / 2) * gap
      fit(value, 96, inner / 2 - 30)
      text(value, x, line, color.ink)
      font(36, 600)
      text(label, x, line + 58, color.muted)
    })
  } else if (kind === 'radar') {
    const radius = tall ? 320 : 220
    const y = center + (tall ? 60 : 50)
    statRow([stats[0], stats[1], stats[3]], center - radius - (tall ? 200 : 110))
    const max = Math.max(1, ...data.groups.map((g) => g.value))
    const point = (i: number, r: number): [number, number] => {
      const angle = (Math.PI * 2 * i) / data.groups.length - Math.PI / 2
      return [width / 2 + Math.cos(angle) * r, y + Math.sin(angle) * r]
    }
    const polygon = (r: (i: number) => number) => {
      ctx.beginPath()
      data.groups.forEach((_, i) => ctx.lineTo(...point(i, r(i))))
      ctx.closePath()
    }
    ctx.strokeStyle = color.line
    ctx.lineWidth = 2
    for (const step of [0.25, 0.5, 0.75, 1]) {
      polygon(() => radius * step)
      ctx.stroke()
    }
    // Satu juring per kelompok otot, jadi tetap terbaca walau hanya dua otot yang dilatih.
    const half = Math.PI / data.groups.length - 0.12
    data.groups.forEach((group, i) => {
      if (!group.value) return
      const angle = (Math.PI * 2 * i) / data.groups.length - Math.PI / 2
      ctx.beginPath()
      ctx.moveTo(width / 2, y)
      ctx.arc(width / 2, y, (radius * group.value) / max, angle - half, angle + half)
      ctx.closePath()
      ctx.globalAlpha = 0.3
      ctx.fillStyle = color.accent
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.strokeStyle = color.accent
      ctx.lineWidth = 6
      ctx.stroke()
    })
    data.groups.forEach((group, i) => {
      const [x, line] = point(i, radius + 46)
      font(32, 700)
      text(group.label, x, line + 12, color.muted, x > width / 2 + 10 ? 'left' : x < width / 2 - 10 ? 'right' : 'center')
    })
  } else if (kind === 'total') {
    const icon = tall ? 460 : 280
    const y = center - (icon + 320) / 2
    font(48, 700)
    text(tr('Total yang kamu angkat'), width / 2, y + 40, color.ink, 'center')
    const value = `${data.volume} ${data.unit}`
    fit(value, 170, inner)
    text(value, width / 2, y + 220, color.accent, 'center')
    if (data.comparison) {
      const label = tr('Setara {0}', data.comparison.label)
      fit(label, 46, inner)
      text(label, width / 2, y + 300, color.ink, 'center')
      if (data.comparison.image) ctx.drawImage(data.comparison.image, width / 2 - icon / 2, y + 340, icon, icon)
    }
  } else {
    const step = tall ? 250 : 170
    const rows = [stats[0], stats[1], stats[3]]
    rows.forEach(([label, value], i) => {
      const y = center - step + i * step
      fit(value, tall ? 120 : 84, inner)
      text(value, width / 2, y, color.ink, 'center')
      font(38, 600)
      text(label, width / 2, y + 60, color.muted, 'center')
    })
  }
  ctx.restore()
}
