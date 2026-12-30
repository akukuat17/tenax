import type { Profile } from '../../types'
import { storage } from '../adapter'
import { KEYS } from '../keys'

const isProfile = (value: unknown): value is Profile =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Profile).name === 'string' &&
  ['string', 'undefined'].includes(typeof (value as Profile).photo)

const EMPTY: Profile = { name: '' }
let cache: Profile | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

window.addEventListener('storage', (event) => {
  if (event.key !== KEYS.profile && event.key !== null) return
  cache = null
  notify()
})

export const profileRepository = {
  get: (): Profile => (cache ??= storage.read(KEYS.profile, isProfile, EMPTY)),
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
  save(profile: Profile) {
    storage.write(KEYS.profile, profile)
    cache = profile
    notify()
  },
}
