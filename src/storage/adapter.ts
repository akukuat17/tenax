import { tr } from '../lib/i18n'
/** Satu-satunya modul yang menyentuh localStorage. */
import { DAMAGED_PREFIX, PREFIX } from './keys'

/** Kunci yang datanya rusak dan belum bisa disalin, jadi tidak boleh ditimpa. */
const locked = new Set<string>()

const keysStartingWith = (prefix: string) => {
  try {
    return Object.keys(localStorage).filter((key) => key.startsWith(prefix))
  } catch {
    return []
  }
}

/** Salin data rusak, baru ganti aslinya dengan bagian yang utuh. Kalau gagal disalin, aslinya dikunci. */
function setAside(key: string, raw: string, clean: unknown) {
  try {
    if (!keysStartingWith(DAMAGED_PREFIX).some((copy) => localStorage.getItem(copy) === raw)) {
      localStorage.setItem(`${DAMAGED_PREFIX}${key.replace(PREFIX, '')}:${Date.now()}`, raw)
    }
  } catch {
    locked.add(key)
    return
  }
  try {
    localStorage.setItem(key, JSON.stringify(clean))
  } catch {
    // Salinan sudah aman; aslinya dibersihkan lagi saat ada data baru yang disimpan.
  }
}

export const storage = {
  /** `salvage` mengambil bagian yang masih utuh dari data yang tidak lolos pemeriksaan. */
  read<T>(key: string, isValid: (value: unknown) => value is T, fallback: T, salvage?: (value: unknown) => T): T {
    let raw: string | null = null
    try {
      raw = localStorage.getItem(key)
      if (raw === null) return fallback
      const value: unknown = JSON.parse(raw)
      if (isValid(value)) return value
      const clean = salvage ? salvage(value) : fallback
      setAside(key, raw, clean)
      return clean
    } catch {
      if (raw !== null) setAside(key, raw, fallback)
      return fallback
    }
  },
  hasDamaged: () => locked.size > 0 || keysStartingWith(DAMAGED_PREFIX).length > 0,
  /** Membuang salinan data rusak dan mengizinkan data lama ditimpa. */
  clearDamaged(): void {
    keysStartingWith(DAMAGED_PREFIX).forEach((key) => localStorage.removeItem(key))
    locked.clear()
  },
  /** Semua isi penyimpanan tenax apa adanya, untuk diselamatkan saat ada masalah. */
  dump: (): Record<string, string> =>
    Object.fromEntries(keysStartingWith(PREFIX).map((key) => [key, localStorage.getItem(key) ?? ''])),
  /** Memindahkan data ke kunci baru tanpa menimpa data yang sudah ada di sana. */
  rename(from: string, to: string): void {
    const raw = localStorage.getItem(from)
    if (raw === null) return
    if (localStorage.getItem(to) === null) localStorage.setItem(to, raw)
    localStorage.removeItem(from)
  },
  write(key: string, value: unknown): void {
    if (locked.has(key)) {
      throw new Error(tr('Data lama rusak dan belum bisa disalin. Unduh dulu lewat peringatan di atas halaman.'))
    }
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      throw new Error(tr('Data gagal disimpan. Penyimpanan peramban penuh atau diblokir.'))
    }
  },
}
