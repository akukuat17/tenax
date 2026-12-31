import type { Settings } from '../../types'
import { cleanSettings } from '../../lib/validate'
import { storage } from '../adapter'
import { KEYS } from '../keys'

const DEFAULTS: Settings = { unit: 'kg', theme: 'gelap', defaultRestSeconds: 90, weeklyGoal: 4, keepAwake: true, language: 'id', accent: '#f97316', iconColor: '', background: 'netral', figure: 'male', appIcon: 'barbel', streakReminder: true, tutorialSeen: false }

/** Utuh kalau tidak ada nilai dikenal yang ditolak `cleanSettings`. */
const isSettings = (value: unknown): value is Partial<Settings> => {
  if (typeof value !== 'object' || value === null) return false
  const clean = cleanSettings(value)
  return Object.keys(DEFAULTS).every((key) => !(key in value) || key in clean)
}

const salvage = (value: unknown): Partial<Settings> => cleanSettings(value)

export const settingsRepository = {
  get: (): Settings => ({ ...DEFAULTS, ...storage.read(KEYS.settings, isSettings, {}, salvage) }),
  save: (settings: Settings) => storage.write(KEYS.settings, settings),
}
