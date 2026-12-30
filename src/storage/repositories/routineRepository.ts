import type { Routine } from '../../types'
import { isRoutine } from '../../lib/validate'
import { KEYS } from '../keys'
import { createListStore } from '../listStore'

export const routineRepository = createListStore<Routine>(KEYS.routines, isRoutine)
