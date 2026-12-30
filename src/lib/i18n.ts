import { EN } from '../data/en'

export type Language = 'id' | 'en'

/** Dibaca sekali saat aplikasi dibuka. Mengganti bahasa memuat ulang halaman. */
export function savedLanguage(): Language {
  try {
    return JSON.parse(localStorage.getItem('tenax:pengaturan') ?? '{}').language === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

export const LANGUAGE = savedLanguage()
export const LOCALE = LANGUAGE === 'en' ? 'en-GB' : 'id-ID'

/**
 * Teks bahasa Indonesia sekaligus menjadi kuncinya. `{0}`, `{1}` diisi dari argumen.
 * Teks yang belum punya terjemahan tampil apa adanya.
 */
export function tr(text: string, ...args: unknown[]): string {
  const template = (LANGUAGE === 'en' ? EN[text] : undefined) ?? text
  if (!args.length) return template
  const result = template.replace(/\{(\d)\}/g, (_, i) => String(args[Number(i)]))
  // Bahasa Inggris: "1 weeks" menjadi "1 week". Angka seperti "1 / 4" atau "2.1" tidak kena.
  return LANGUAGE === 'en' ? result.replace(/(^|[^\d.,/] |[(•+] ?)1 (week|day|set|session|exercise|record|rep)s\b/g, '$11 $2') : result
}
