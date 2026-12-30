import type { Exercise } from '../../types'
import { isExercise } from '../../lib/validate'
import { KEYS } from '../keys'
import { createListStore } from '../listStore'

export const exerciseRepository = createListStore<Exercise>(KEYS.customExercises, isExercise)
