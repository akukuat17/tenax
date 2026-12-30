import { LOCALE } from './i18n'
import type { Settings } from '../types'

const LBS_PER_KG = 2.2046226218
type Unit = Settings['unit']

export const fromKg = (kg: number, unit: Unit) => (unit === 'kg' ? kg : kg * LBS_PER_KG)
export const toKg = (value: number, unit: Unit) => (unit === 'kg' ? value : value / LBS_PER_KG)

export const formatNumber = (value: number, digits = 1) =>
  value.toLocaleString(LOCALE, { maximumFractionDigits: digits })

export const formatWeight = (kg: number, unit: Unit) => `${formatNumber(fromKg(kg, unit))} ${unit}`
