import { Capacitor, registerPlugin } from '@capacitor/core'
import type { Settings } from '../types'

const Ikon = registerPlugin<{ set(options: { name: Settings['appIcon'] }): Promise<void> }>('Ikon')

export const iconFile = (name: Settings['appIcon']) => `favicon${name === 'panah' ? '-panah' : ''}.svg`

export function applyAppIcon(name: Settings['appIcon']) {
  if (Capacitor.getPlatform() === 'android') {
    void Ikon.set({ name }).catch(() => undefined)
    return
  }
  // Di web hanya ikon tab dan ikon "Tambah ke Layar Utama" yang bisa diganti.
  const suffix = name === 'panah' ? '-panah' : ''
  document.querySelector('link[rel="icon"]')?.setAttribute('href', `./${iconFile(name)}`)
  document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute('href', `./icons/apple-touch-180${suffix}.png`)
}
