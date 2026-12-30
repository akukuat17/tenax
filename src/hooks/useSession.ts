import { useCallback, useSyncExternalStore } from 'react'
import { useToast } from '../context/ToastContext'
import { sessionRepository } from '../storage/repositories/sessionRepository'
import type { ActiveSession } from '../types'

export function useSession() {
  const session = useSyncExternalStore(sessionRepository.subscribe, sessionRepository.get)
  const toast = useToast()

  const setSession = useCallback(
    (next: ActiveSession | null) => {
      try {
        sessionRepository.set(next)
      } catch (error) {
        toast((error as Error).message)
      }
    },
    [toast],
  )

  /** Selalu mengubah data terbaru, bukan salinan lama dari render sebelumnya. */
  const update = useCallback(
    (change: (current: ActiveSession) => ActiveSession) => {
      const current = sessionRepository.get()
      if (current) setSession(change(current))
    },
    [setSession],
  )

  return { session, setSession, update }
}
