import { useSyncExternalStore } from 'react'
import { routineRepository } from '../storage/repositories/routineRepository'

export const useRoutines = () =>
  useSyncExternalStore(routineRepository.subscribe, routineRepository.getAll)
