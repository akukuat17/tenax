import { useSyncExternalStore } from 'react'
import { workoutRepository } from '../storage/repositories/workoutRepository'

export const useWorkouts = () => useSyncExternalStore(workoutRepository.subscribe, workoutRepository.getAll)
