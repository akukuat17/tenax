import { App } from '@capacitor/app'
import { useEffect } from 'react'
import { isNative } from '../lib/native'
import { syncReminder } from '../lib/streakReminder'
import { useSession } from './useSession'
import { useWorkouts } from './useWorkouts'

/** Di aplikasi Android: jadwal pengingat mengikuti riwayat, dan diperiksa lagi saat aplikasi dibuka kembali. */
export function useStreakReminder() {
  const workouts = useWorkouts()
  const { session } = useSession()
  const sessionStart = session?.startedAt
  useEffect(() => {
    if (!isNative) return
    syncReminder(workouts, sessionStart)
    const listener = App.addListener('resume', () => syncReminder(workouts, sessionStart))
    return () => void listener.then((handle) => handle.remove())
  }, [workouts, sessionStart])
}
