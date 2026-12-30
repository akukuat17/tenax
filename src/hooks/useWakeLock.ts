import { useEffect } from 'react'

/** Menahan layar tetap nyala. Peramban yang tidak mendukung atau menolak diabaikan. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let stopped = false
    const request = async () => {
      if (document.visibilityState !== 'visible' || (lock && !lock.released)) return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (stopped) await next.release()
        else lock = next
      } catch {
        // Ditolak, misalnya saat baterai lemah.
      }
    }
    void request()
    // Kunci otomatis lepas saat aplikasi disembunyikan, jadi diminta lagi saat kembali.
    document.addEventListener('visibilitychange', request)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release().catch(() => {})
    }
  }, [active])
}
