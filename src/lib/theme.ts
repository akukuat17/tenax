import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import type { Settings } from '../types'
import { tr } from './i18n'

/** Warna bawaan ilustrasi (lihat tintSvg). */
export const DEFAULT_ACCENT = '#f97316'
/** Aksen perak, senada dengan ikonnya. Di mode terang menjadi grafit. */
export const SILVER = '#d4d4d8'
export const shownAccent = (accent: string, theme: Settings['theme']) => (accent === SILVER && theme === 'terang' ? '#27272a' : accent)

/** Pilihan warna siap pakai; warna lain lewat pemilih warna. */
export const SWATCHES = [
  { value: DEFAULT_ACCENT, label: tr('Oranye') },
  { value: '#ef4444', label: tr('Merah') },
  { value: '#ec4899', label: tr('Merah muda') },
  { value: '#8b5cf6', label: tr('Ungu') },
  { value: '#3b82f6', label: tr('Biru') },
  { value: '#06b6d4', label: tr('Toska') },
  { value: '#22c55e', label: tr('Hijau') },
  { value: '#eab308', label: tr('Kuning') },
  { value: SILVER, label: tr('Perak') },
]

type Surface = { bg: string; surface: string; raised: string; line: string }

/** Warna latar. "netral" memakai nilai bawaan di index.css. */
export const BACKGROUNDS: { value: Settings['background']; label: string; gelap?: Surface; terang?: Surface }[] = [
  { value: 'netral', label: tr('Netral') },
  {
    value: 'biru',
    label: tr('Biru'),
    gelap: { bg: '#0b1120', surface: '#121a2d', raised: '#1d2740', line: '#26324f' },
    terang: { bg: '#eff6ff', surface: '#ffffff', raised: '#e2edfd', line: '#d3e2f8' },
  },
  {
    value: 'hijau',
    label: tr('Hijau'),
    gelap: { bg: '#0a120e', surface: '#111c17', raised: '#1b2a23', line: '#23372d' },
    terang: { bg: '#f0fdf4', surface: '#ffffff', raised: '#e0f5e8', line: '#d0ebda' },
  },
  {
    value: 'ungu',
    label: tr('Ungu'),
    gelap: { bg: '#100c18', surface: '#181325', raised: '#251d38', line: '#312749' },
    terang: { bg: '#f7f4ff', surface: '#ffffff', raised: '#ede7fc', line: '#e1d8f7' },
  },
  {
    value: 'merah-muda',
    label: tr('Merah muda'),
    gelap: { bg: '#160c11', surface: '#20131a', raised: '#311d27', line: '#402634' },
    terang: { bg: '#fdf2f8', surface: '#ffffff', raised: '#fbe4f0', line: '#f6d5e6' },
  },
]

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** Campur `hex` dengan `other`; `amount` adalah porsi `other` (0–1). */
export const mix = (hex: string, other: string, amount: number) => {
  const to = rgb(other)
  return `#${rgb(hex).map((c, i) => Math.round(c + (to[i] - c) * amount).toString(16).padStart(2, '0')).join('')}`
}

const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

/** Geser warna ke terang atau gelap sampai terbaca di atas `behind`. */
export function readable(hex: string, behind: string, ratio: number) {
  const target = luminance(behind) < 0.18 ? '#ffffff' : '#000000'
  let amount = 0
  let result = hex.toLowerCase()
  while (contrast(result, behind) < ratio && amount < 1) result = mix(hex, target, (amount += 0.05))
  return result
}

/** Warna teks di atas bidang beraksen. */
export function textOn(accent: string) {
  const dark = mix(accent, '#000000', 0.9)
  return contrast(accent, dark) >= contrast(accent, '#ffffff') ? dark : '#ffffff'
}

/** Ilustrasi digambar dengan palet oranye; ganti keempat nadanya mengikuti aksen. */
export function tintSvg(svg: string, accent: string) {
  if (accent === DEFAULT_ACCENT) return svg
  return svg
    .replaceAll('#f97316', accent)
    .replaceAll('#9a3412', mix(accent, '#000000', 0.45))
    .replaceAll('#fed7aa', mix(accent, '#ffffff', 0.65))
    .replaceAll('#431407', mix(accent, '#000000', 0.75))
}

export function applyTheme({ theme, accent: chosen, iconColor, background }: Settings) {
  const accent = shownAccent(chosen, theme)
  const root = document.documentElement
  root.dataset.theme = theme
  const surface = BACKGROUNDS.find((b) => b.value === background)?.[theme]
  for (const name of ['bg', 'surface', 'raised', 'line'] as const) {
    if (surface) root.style.setProperty(`--${name}`, surface[name])
    else root.style.removeProperty(`--${name}`)
  }
  // Kartu gelap di desain ikut warna latar.
  if (surface && theme === 'gelap') root.style.setProperty('--obsidian', surface.surface)
  else root.style.removeProperty('--obsidian')
  const bg = surface?.bg ?? (theme === 'gelap' ? '#0e1012' : '#f8fafc')
  // Latar paling berat untuk teks: bidang "raised".
  const worst = surface?.raised ?? (theme === 'gelap' ? '#22252b' : '#eef2f6')
  // Juga harus terbaca di lencana: aksen 20% di atas latar.
  const ink = readable(readable(accent, worst, 4.5), mix(bg, accent, 0.2), 4.5)
  root.style.setProperty('--accent', accent)
  root.style.setProperty('--on-accent', textOn(accent))
  root.style.setProperty('--accent-ink', ink)
  root.style.setProperty('--chart', readable(accent, bg, 3))
  if (iconColor) {
    root.dataset.ikon = ''
    root.style.setProperty('--icon', readable(iconColor, worst, 3))
  } else {
    delete root.dataset.ikon
    root.style.removeProperty('--icon')
  }
  // Ikon jam dan baterai harus kontras dengan latar aplikasi.
  if (Capacitor.isNativePlatform()) void SystemBars.setStyle({ style: theme === 'gelap' ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg)
}
