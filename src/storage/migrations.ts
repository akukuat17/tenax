import { storage } from './adapter'
import { KEYS, LEGACY_PREFIX, PREFIX } from './keys'

export const SCHEMA_VERSION = 2

const isNumber = (value: unknown): value is number => typeof value === 'number'

export function migrate(): void {
  try {
    if (storage.read(KEYS.version, isNumber, 0) >= SCHEMA_VERSION) return
    // v2: aplikasi berganti nama, data lama ikut dipindahkan.
    for (const key of Object.values(KEYS)) storage.rename(key.replace(PREFIX, LEGACY_PREFIX), key)
    storage.write(KEYS.version, SCHEMA_VERSION)
  } catch {
    // Penyimpanan diblokir atau penuh: aplikasi tetap jalan, dicoba lagi saat dibuka berikutnya.
  }
}
