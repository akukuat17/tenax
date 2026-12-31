import { useEffect, useState } from 'react'
import { useSettings } from '../context/SettingsContext'
import { streakAtRisk } from '../lib/streak'
import { useWorkouts } from './useWorkouts'

/** Benar kalau sudah jam 10 malam dan belum ada latihan hari ini. Diperiksa ulang tiap 30 detik. */
export function useStreakRisk() {
  const workouts = useWorkouts()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const timer = window.setInterval(tick, 30_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return useSettings().settings.streakReminder && streakAtRisk(workouts, now)
}
