import { LocalNotifications } from '@capacitor/local-notifications'
import type { Workout } from '../types'
import { addDays, dayKey, startOfDay } from './dates'
import { isNative } from './native'
import { dayStreak, MAX_REST_DAYS, WARN_HOUR, warningText } from './streak'

const ID = 1

/** Jam 22.00 di hari terakhir sebelum streak putus, atau null kalau tidak ada yang perlu diingatkan. */
export function nextReminder(workouts: Workout[], now = new Date()) {
  const { status, rested } = dayStreak(workouts, now)
  if (status === 'mati') return null
  const at = addDays(startOfDay(now), MAX_REST_DAYS + 1 - rested)
  at.setHours(WARN_HOUR)
  return at > now ? at : null
}

let queue: Promise<unknown> = Promise.resolve()

/**
 * Menjadwalkan ulang pengingat di sistem Android, jadi tetap bunyi walau aplikasi ditutup.
 * `sessionStart` adalah waktu mulai sesi yang sedang berjalan.
 */
export function syncReminder(enabled: boolean, workouts: Workout[], sessionStart?: string) {
  if (!isNative) return
  queue = queue
    .then(async () => {
      await LocalNotifications.cancel({ notifications: [{ id: ID }] })
      if (!enabled) return
      if ((await LocalNotifications.checkPermissions()).display !== 'granted') return
      const at = nextReminder(workouts)
      // Sedang latihan di hari itu: tidak perlu diingatkan.
      if (!at || (sessionStart && dayKey(new Date(sessionStart)) === dayKey(at))) return
      const { exact_alarm } = await LocalNotifications.checkExactNotificationSetting()
      await LocalNotifications.schedule({
        // Tanpa izin alarm tepat waktu, Android boleh menggeser jamnya sedikit.
        notifications: [{ id: ID, ...warningText(), schedule: { at, allowWhileIdle: true }, isExactNotification: exact_alarm === 'granted' }],
      })
    })
    .catch((error) => console.warn('Pengingat gagal dijadwalkan', error))
}

/** Minta izin notifikasi, lalu izin "Alarm & pengingat" supaya bunyinya tepat jam 22.00. */
export async function requestReminderPermission() {
  const { display } = await LocalNotifications.requestPermissions()
  if (display === 'granted' && (await LocalNotifications.checkExactNotificationSetting()).exact_alarm !== 'granted') {
    await LocalNotifications.changeExactNotificationSetting()
  }
  return display
}
