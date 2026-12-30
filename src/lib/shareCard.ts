import { DEFAULT_ACCENT, readable, textOn } from './theme'
import { tr } from './i18n'
/** Menggambar kartu bagikan di canvas. Semua diproses di perangkat. */
export const RATIOS = { '9:16': [1080, 1920], '1:1': [1080, 1080] } as const
export type Ratio = keyof typeof RATIOS
export type CardStyle = 'gelap' | 'terang' | 'bening'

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
  /** Diisi untuk kartu khusus satu rekor. */
  record?: { exercise: string; kind: string; value: string; gain: string }
}

export interface CardOptions {
  ratio: Ratio
  style: CardStyle
  photo?: ImageBitmap | null
  accent?: string
}

export const FONT = '"Plus Jakarta Sans Variable", system-ui, sans-serif'
const PAD = 90

const palettes = (accent: string) => ({
  gelap: { bg: '#111315', ink: '#ffffff', muted: '#94a3b8', line: 'rgba(255,255,255,0.14)', accent: readable(accent, '#111315', 4.5), scrim: 'rgba(10,11,13,0.62)' },
  terang: { bg: '#ffffff', ink: '#0f172a', muted: '#526073', line: 'rgba(15,23,42,0.14)', accent: readable(accent, '#ffffff', 4.5), scrim: 'rgba(255,255,255,0.78)' },
  bening: { bg: null, ink: '#ffffff', muted: '#e2e8f0', line: 'rgba(255,255,255,0.45)', accent, scrim: null },
})

export function drawCard(canvas: HTMLCanvasElement, data: CardData, { ratio, style, photo, accent = DEFAULT_ACCENT }: CardOptions) {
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
    const scale = Math.max(width / photo.width, height / photo.height)
    ctx.drawImage(photo, (width - photo.width * scale) / 2, (height - photo.height * scale) / 2, photo.width * scale, photo.height * scale)
    if (color.scrim) {
      ctx.fillStyle = color.scrim
      ctx.fillRect(0, 0, width, height)
    }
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

  if (data.record) {
    const { record } = data
    const middle = height / 2
    ctx.letterSpacing = '4px'
    font(40, 800)
    text(tr('REKOR PRIBADI BARU'), width / 2, middle - 250, color.accent, 'center')
    ctx.letterSpacing = '0px'
    font(70, 800)
    wrap(record.exercise, inner, 2).forEach((line, i) => text(line, width / 2, middle - 140 + i * 84, color.ink, 'center'))
    fit(record.value, 210, inner)
    text(record.value, width / 2, middle + 170, color.ink, 'center')
    font(40, 600)
    text(record.kind, width / 2, middle + 250, color.muted, 'center')
    font(56, 800)
    text(record.gain, width / 2, middle + 345, color.accent, 'center')
    return
  }

  let y = tall ? 420 : 250
  font(tall ? 96 : 68, 800)
  const titles = wrap(data.title, inner, tall ? 2 : 1)
  titles.forEach((line, i) => text(line, PAD, y + i * 108, color.ink))
  y += (titles.length - 1) * 108 + (tall ? 68 : 54)
  font(tall ? 40 : 32, 600)
  text(clip(data.subtitle, inner), PAD, y, color.muted)

  y += tall ? 120 : 64
  ctx.letterSpacing = '3px'
  font(30, 800)
  text(tr('TOTAL VOLUME'), PAD, y, color.muted)
  ctx.letterSpacing = '0px'
  const size = fit(data.volume, tall ? 180 : 124, inner - 130)
  y += size * 0.95
  text(data.volume, PAD, y, color.accent)
  const volumeWidth = ctx.measureText(data.volume).width
  font(tall ? 60 : 46, 800)
  text(data.unit, PAD + volumeWidth + 18, y, color.accent)

  y += tall ? 70 : 42
  ctx.fillStyle = color.line
  ctx.fillRect(PAD, y, inner, 2)
  y += tall ? 70 : 52
  const stats = [
    [tr('Durasi'), data.duration],
    [tr('Set'), String(data.sets)],
    [tr('PR Baru'), tr('{0} Rekor', data.records)],
  ]
  stats.forEach(([label, value], i) => {
    const x = PAD + (inner / 3) * i
    font(30, 600)
    text(label, x, y, color.muted)
    font(tall ? 48 : 40, 800)
    text(value, x, y + (tall ? 60 : 50), i === 2 && data.records > 0 ? color.accent : color.ink)
  })
  y += tall ? 130 : 84

  if (data.comparison) {
    const boxHeight = tall ? 150 : 84
    const icon = tall ? 110 : 66
    ctx.save()
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = style === 'terang' ? 'rgba(15,23,42,0.06)' : style === 'gelap' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.35)'
    ctx.beginPath()
    ctx.roundRect(PAD, y, inner, boxHeight, 28)
    ctx.fill()
    ctx.restore()
    if (data.comparison.image) ctx.drawImage(data.comparison.image, PAD + 24, y + (boxHeight - icon) / 2, icon, icon)
    const x = PAD + icon + 48
    const max = inner - icon - 72
    const middle = y + boxHeight / 2 + (tall ? 14 : 11)
    font(tall ? 40 : 32, 800)
    text(tr('Setara'), x, middle, color.ink)
    const lead = ctx.measureText(tr('Setara ')).width
    let labelSize = tall ? 40 : 32
    while (labelSize > 22 && ctx.measureText(data.comparison.label).width > max - lead) font((labelSize -= 2), 800)
    text(clip(data.comparison.label, max - lead), x + lead, middle, color.accent)
    y += boxHeight + (tall ? 84 : 52)
  } else y += tall ? 30 : 32

  const row = tall ? 76 : 48
  const room = Math.max(0, Math.floor((footer - 90 - y) / row) + 1)
  const shown = data.exercises.length > room ? data.exercises.slice(0, Math.max(0, room - 1)) : data.exercises
  shown.forEach((exercise, i) => {
    const line = y + i * row
    const detail = tr('{0}{1} set', exercise.record ? tr('PR • ') : '', exercise.sets)
    font(tall ? 36 : 30, 800)
    const detailWidth = ctx.measureText(detail).width
    text(detail, width - PAD, line, exercise.record ? color.accent : color.muted, 'right')
    font(tall ? 38 : 32, 600)
    text(clip(exercise.name, inner - detailWidth - 40), PAD, line, color.ink)
  })
  if (shown.length < data.exercises.length && room > 0) {
    font(tall ? 34 : 28, 600)
    text(tr('+{0} gerakan lainnya', data.exercises.length - shown.length), PAD, y + shown.length * row, color.muted)
  }
}
