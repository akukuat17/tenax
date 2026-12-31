import { isMeasurement } from '../../lib/measurements'
import { KEYS } from '../keys'
import { createListStore } from '../listStore'

export const measurementRepository = createListStore(KEYS.measurements, isMeasurement)
