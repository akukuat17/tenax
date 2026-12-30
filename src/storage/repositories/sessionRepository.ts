import type { ActiveSession } from '../../types'
import { storage } from '../adapter'
import { isActiveSession } from '../../lib/validate'
import { KEYS } from '../keys'

const isSession = (value: unknown): value is ActiveSession | null => value === null || isActiveSession(value)

let cache: ActiveSession | null | undefined
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

window.addEventListener('storage', (event) => {
  if (event.key !== KEYS.session && event.key !== null) return
  cache = undefined
  notify()
})

export const sessionRepository = {
  get(): ActiveSession | null {
    if (cache === undefined) cache = storage.read(KEYS.session, isSession, null)
    return cache
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
  /** Sesi tetap ada di memori walau penyimpanan gagal; kesalahan diteruskan ke pemanggil. */
  set(session: ActiveSession | null) {
    cache = session
    notify()
    storage.write(KEYS.session, session)
  },
}
