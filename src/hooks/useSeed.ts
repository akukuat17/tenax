import { tr } from '../lib/i18n'
import { createSeed, SEED_PREFIX } from '../data/seed'
import { useToast } from '../context/ToastContext'
import { routineRepository } from '../storage/repositories/routineRepository'
import { workoutRepository } from '../storage/repositories/workoutRepository'
import { useExercises } from './useExercises'

export function useSeed() {
  const exercises = useExercises()
  const toast = useToast()

  const run = (action: () => void, success: string) => {
    try {
      action()
      toast(success)
    } catch (error) {
      toast((error as Error).message)
    }
  }

  return {
    load: () =>
      run(() => {
        const { routines, workouts } = createSeed(exercises)
        routineRepository.saveMany(routines)
        workoutRepository.saveMany(workouts)
      }, tr('Data contoh 4 minggu dimuat')),
    clear: () =>
      run(() => {
        routineRepository.removeWhere((r) => r.id.startsWith(SEED_PREFIX))
        workoutRepository.removeWhere((w) => w.id.startsWith(SEED_PREFIX))
      }, tr('Data contoh dihapus')),
  }
}
