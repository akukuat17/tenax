import { COMPARISONS } from '../data/comparisons'
import type { ComparisonItem, Workout } from '../types'
import { workoutVolume } from './stats'
import { formatNumber } from './units'

export interface Comparison {
  item: ComparisonItem
  times: number
  /** Misalnya "1 mobil kecil" atau "2,4× mobil kecil". */
  label: string
}

/** Benda terbesar yang tidak melebihi volume. Di bawah benda teringan tidak ada pembanding. */
export function compareVolume(volumeKg: number, items: ComparisonItem[] = COMPARISONS): Comparison | null {
  const item = [...items].reverse().find((i) => volumeKg + 1e-6 >= i.weightKg)
  if (!item) return null
  // Dibulatkan ke bawah supaya tidak melebih-lebihkan.
  const times = Math.floor((volumeKg / item.weightKg) * 10 + 1e-6) / 10
  return { item, times, label: times === 1 ? `1 ${item.name}` : `${formatNumber(times)}× ${item.name}` }
}

export const lifetimeVolume = (history: Workout[]) => history.reduce((sum, w) => sum + workoutVolume(w), 0)

/** Kapan tiap benda pertama kali terkumpul, menurut total volume sepanjang waktu. */
export function unlocks(history: Workout[], items: ComparisonItem[] = COMPARISONS) {
  const found: { item: ComparisonItem; workout: Workout }[] = []
  let total = 0
  let next = 0
  for (const workout of [...history].sort((a, b) => a.startedAt.localeCompare(b.startedAt))) {
    total += workoutVolume(workout)
    while (next < items.length && total + 1e-6 >= items[next].weightKg) found.push({ item: items[next++], workout })
  }
  return found
}
