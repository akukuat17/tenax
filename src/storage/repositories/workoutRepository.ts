import type { Workout } from '../../types'
import { isWorkout } from '../../lib/validate'
import { KEYS } from '../keys'
import { createListStore } from '../listStore'

export const workoutRepository = createListStore<Workout>(KEYS.workouts, isWorkout)
