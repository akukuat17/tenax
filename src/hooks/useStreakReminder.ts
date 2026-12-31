import { App } from '@capacitor/app'
import { useEffect } from 'react'
import { useSettings } from '../context/SettingsContext'
import { isNative } from '../lib/native'
import { syncReminder } from '../lib/streakReminder'
import { useSession } from './useSession'
import { useWorkouts } from './useWorkouts'

/** Di aplikasi Android: jadwal pengingat mengikuti riwayat, dan diperiksa lagi saat aplikasi dibuka kembali. */
export function useStreakReminder() {
  const workouts = useWorkouts()
  const enabled = useSettings().settings.streakReminder
  const { session } = useSession()
  const sessionStart = session?.startedAt
  useEffect(() => {
    if (!isNative) return
    syncReminder(enabled, workouts, sessionStart)
    const listener = App.addListener('resume', () => syncReminder(enabled, workouts, sessionStart))
    return () => void listener.then((handle) => handle.remove())
  }, [enabled, workouts, sessionStart])
}
