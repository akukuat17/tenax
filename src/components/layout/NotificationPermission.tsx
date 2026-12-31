import { LocalNotifications } from '@capacitor/local-notifications'
import { useEffect, useState } from 'react'
import { useSession } from '../../hooks/useSession'
import { useWorkouts } from '../../hooks/useWorkouts'
import { tr } from '../../lib/i18n'
import { isNative } from '../../lib/native'
import { requestReminderPermission, syncReminder } from '../../lib/streakReminder'
import { notificationState } from '../../lib/streak'

/** Tombol izin notifikasi; browser dan Android hanya mau menanyakan setelah diketuk. */
export function NotificationPermissionButton() {
  const [state, setState] = useState<string>(isNative ? 'memeriksa' : notificationState)
  const workouts = useWorkouts()
  const { session } = useSession()

  useEffect(() => {
    if (isNative) void LocalNotifications.checkPermissions().then(({ display }) => setState(display))
  }, [])

  const ask = async () => {
    if (!isNative) return setState(await Notification.requestPermission())
    setState(await requestReminderPermission())
    syncReminder(true, workouts, session?.startedAt)
  }

  if (state === 'memeriksa') return null
  if (state === 'granted') return <span className="text-sm font-bold text-accent-ink">{tr('Aktif')}</span>
  if (state === 'denied') {
    return (
      <span className="max-w-40 text-right text-xs text-muted">
        {isNative ? tr('Diblokir. Izinkan lewat setelan HP.') : tr('Diblokir. Izinkan lewat setelan browser.')}
      </span>
    )
  }
  if (state === 'tidak-didukung') return <span className="text-xs text-muted">{tr('Tidak didukung di sini')}</span>
  return (
    <button type="button" onClick={() => void ask()} className="min-h-11 rounded-full bg-accent px-4 text-sm font-extrabold text-on-accent">
      {tr('Aktifkan')}
    </button>
  )
}
