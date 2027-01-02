import { App } from '@capacitor/app'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

/** Benar kalau berjalan sebagai aplikasi Android (APK), bukan di browser. */
export const isNative = Capacitor.isNativePlatform()

const base64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

/** WebView tidak bisa mengunduh, jadi berkas ditulis lalu diserahkan ke menu bagikan HP. */
export async function shareFile(name: string, blob: Blob) {
  const { uri } = await Filesystem.writeFile({ path: name, data: await base64(blob), directory: Directory.Cache })
  try {
    await Share.share({ files: [uri] })
    return true
  } catch (error) {
    if (/cancel/i.test((error as Error).message)) return false
    throw error
  }
}

const Galeri = registerPlugin<{ save(options: { name: string; data: string }): Promise<void> }>('Galeri')

/** Simpan PNG ke Galeri HP. `false` berarti HP-nya terlalu lama dan perlu lewat menu bagikan. */
export async function saveToGallery(name: string, blob: Blob) {
  try {
    await Galeri.save({ name, data: await base64(blob) })
    return true
  } catch (error) {
    if ((error as Error).message === 'TIDAK_DIDUKUNG') return false
    throw error
  }
}

/** Tombol kembali Android: tutup menu atau dialog dulu, baru pindah halaman. */
export function handleBackButton() {
  void App.addListener('backButton', ({ canGoBack }) => {
    const menu = document.querySelector<HTMLElement>('[popover]:popover-open')
    if (menu) return menu.hidePopover()
    const dialog = [...document.querySelectorAll('dialog[open]')].pop()
    if (dialog) return void dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    if (canGoBack) window.history.back()
    else void App.exitApp()
  })
}
