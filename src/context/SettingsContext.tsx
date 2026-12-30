import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { LANGUAGE, savedLanguage } from '../lib/i18n'
import { applyTheme } from '../lib/theme'
import { settingsRepository } from '../storage/repositories/settingsRepository'
import type { Settings } from '../types'
import { useToast } from './ToastContext'

interface SettingsValue {
  settings: Settings
  update: (patch: Partial<Settings>) => void
}

const SettingsContext = createContext<SettingsValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(settingsRepository.get)
  const toast = useToast()

  useLayoutEffect(() => applyTheme(settings), [settings])

  // Terjemahan dibaca saat aplikasi dibuka, jadi ganti bahasa (atau impor cadangan) memuat ulang.
  useEffect(() => {
    if (savedLanguage() !== LANGUAGE) window.location.reload()
  }, [settings.language])

  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    try {
      settingsRepository.save(next)
    } catch (error) {
      toast((error as Error).message)
    }
  }

  return <SettingsContext.Provider value={{ settings, update }}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useSettings harus dipakai di dalam SettingsProvider')
  return value
}
