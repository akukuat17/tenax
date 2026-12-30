import { exerciseRepository } from './repositories/exerciseRepository'
import { profileRepository } from './repositories/profileRepository'
import { routineRepository } from './repositories/routineRepository'
import { sessionRepository } from './repositories/sessionRepository'
import { settingsRepository } from './repositories/settingsRepository'
import { workoutRepository } from './repositories/workoutRepository'

/** Membaca semua data sekali saat dibuka, supaya yang rusak langsung disalin dan diberitahukan. */
export function checkStorage(): void {
  exerciseRepository.getAll()
  routineRepository.getAll()
  workoutRepository.getAll()
  sessionRepository.get()
  settingsRepository.get()
  profileRepository.get()
}
