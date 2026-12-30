import type { Workout } from '../types'
import { addDays, dayKey, startOfDay } from './dates'
import { tr } from './i18n'

/** Jam mulai memperingatkan kalau streak hari ini belum menyala. */
export const WARN_HOUR = 22

const days = (workouts: Workout[]) => new Set(workouts.map((w) => dayKey(new Date(w.startedAt))))

export type StreakStatus = 'menyala' | 'rest' | 'terancam' | 'mati'

/** Jatah hari rest berturut-turut. Dua hari cukup untuk libur akhir pekan di split mana pun. */
export const MAX_REST_DAYS = 2

/**
 * Hari tanpa latihan dihitung rest selama belum lewat jatahnya. `count` hanya menghitung hari latihan.
 * "terancam": jatah rest sudah habis, hari ini kesempatan terakhir.
 */
export function dayStreak(workouts: Workout[], now = new Date()): { count: number; status: StreakStatus; rested: number } {
  const trained = days(workouts)
  const has = (date: Date) => trained.has(dayKey(date))
  const today = startOfDay(now)
  const window = Array.from({ length: MAX_REST_DAYS + 2 }, (_, i) => i)
  const gap = window.find((n) => has(addDays(today, -n)))
  if (gap === undefined) return { count: 0, status: 'mati', rested: 0 }

  let cursor: Date | undefined = addDays(today, -gap)
  let count = 0
  while (cursor) {
    const from: Date = cursor
    count++
    cursor = window.slice(1).map((n) => addDays(from, -n)).find(has)
  }
  const status = gap === 0 ? 'menyala' : gap <= MAX_REST_DAYS ? 'rest' : 'terancam'
  return { count, status, rested: gap }
}

/** Peringatan hanya kalau streak benar-benar akan putus tengah malam nanti. */
export const streakAtRisk = (workouts: Workout[], now = new Date()) =>
  now.getHours() >= WARN_HOUR && dayStreak(workouts, now).status === 'terancam'

export const warningText = () => ({
  title: tr('Streak belum menyala'),
  body: tr('Jatah rest sudah habis. Latihan sebelum tengah malam biar streak tidak putus.'),
})

export const notificationState = (): NotificationPermission | 'tidak-didukung' =>
  typeof Notification === 'undefined' ? 'tidak-didukung' : Notification.permission

/** Kirim notifikasi sistem, paling banyak sekali sehari. */
export async function notifyStreak(now = new Date()) {
  if (notificationState() !== 'granted') return
  const key = 'tenax:ingat-streak'
  try {
    if (localStorage.getItem(key) === dayKey(now)) return
    localStorage.setItem(key, dayKey(now))
    const { title, body } = warningText()
    const options = { body, tag: key, icon: './icons/icon-192.png' }
    // Chrome Android hanya menerima notifikasi lewat service worker.
    const registration = await navigator.serviceWorker?.getRegistration()
    if (registration) await registration.showNotification(title, options)
    else new Notification(title, options)
  } catch {
    // Peringatan di dalam aplikasi tetap tampil.
  }
}
