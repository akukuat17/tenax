import { useSyncExternalStore } from 'react'
import { profileRepository } from '../storage/repositories/profileRepository'

export const useProfile = () => useSyncExternalStore(profileRepository.subscribe, profileRepository.get)
