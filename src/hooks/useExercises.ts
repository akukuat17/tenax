import { useMemo, useSyncExternalStore } from 'react'
import { BUILT_IN_EXERCISES } from '../data/exercises'
import { exerciseRepository } from '../storage/repositories/exerciseRepository'

export function useExercises() {
  const custom = useSyncExternalStore(exerciseRepository.subscribe, exerciseRepository.getAll)
  return useMemo(
    () => [...BUILT_IN_EXERCISES, ...custom].sort((a, b) => a.name.localeCompare(b.name, 'id')),
    [custom],
  )
}
