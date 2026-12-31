import { tr } from './i18n'

export const FIELDS = {
  berat: tr('Berat badan'),
  pinggang: tr('Lingkar pinggang'),
  lemak: tr('Lemak tubuh'),
  massaOtot: tr('Massa tanpa lemak'),
  leher: tr('Leher'),
  bahu: tr('Bahu'),
  dada: tr('Dada'),
  bisepKiri: tr('Bisep kiri'),
  bisepKanan: tr('Bisep kanan'),
  lenganKiri: tr('Lengan bawah kiri'),
  lenganKanan: tr('Lengan bawah kanan'),
  perut: tr('Perut'),
  pinggul: tr('Pinggul'),
  pahaKiri: tr('Paha kiri'),
  pahaKanan: tr('Paha kanan'),
  betisKiri: tr('Betis kiri'),
  betisKanan: tr('Betis kanan'),
}
export type Field = keyof typeof FIELDS

/** Berat disimpan dalam kg, lingkar dalam cm, lemak dalam persen. */
export interface Measurement {
  /** Tanggal (YYYY-MM-DD); satu catatan per hari. */
  id: string
  values: Partial<Record<Field, number>>
  photo?: string
}

export const isWeight = (field: Field) => field === 'berat' || field === 'massaOtot'
export const MAX_VALUE = 1000
export const MAX_PHOTO = 400_000

export function isMeasurement(value: unknown): value is Measurement {
  if (typeof value !== 'object' || value === null) return false
  const { id, values, photo } = value as Measurement
  return (
    typeof id === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(id) &&
    typeof values === 'object' &&
    values !== null &&
    Object.entries(values).every(([key, v]) => key in FIELDS && typeof v === 'number' && v > 0 && v <= MAX_VALUE) &&
    (photo === undefined || (typeof photo === 'string' && photo.startsWith('data:image/') && photo.length <= MAX_PHOTO))
  )
}

export const isMeasurementList = (value: unknown): value is Measurement[] => Array.isArray(value) && value.every(isMeasurement)

/** Titik grafik satu ukuran, terlama dulu. */
export const series = (items: Measurement[], field: Field) =>
  items
    .filter((m) => m.values[field] !== undefined)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((m) => ({ time: new Date(`${m.id}T00:00`).getTime(), value: m.values[field]! }))
