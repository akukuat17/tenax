import { tr } from '../lib/i18n'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { createSession } from '../lib/session'
import type { Routine } from '../types'
import { useExercises } from './useExercises'
import { useSession } from './useSession'

export function useStartSession() {
  const { session, setSession } = useSession()
  const exercises = useExercises()
  const navigate = useNavigate()
  const toast = useToast()

  return (routine: Routine | null) => {
    if (session) toast(tr('Selesaikan atau buang sesi yang sedang berjalan dulu.'))
    else setSession(createSession(routine, exercises))
    navigate('/sesi')
  }
}
