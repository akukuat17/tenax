import { tr } from '../../lib/i18n'
import { downloadRawData } from '../../lib/rescue'
import { Button } from '../ui/Button'

/** Tampil kalau ada halaman yang gagal digambar. Tidak bergantung pada data yang tersimpan. */
export function ErrorPage() {
  const reload = () => window.location.reload()
  const home = () => {
    window.location.hash = '#/'
    window.location.reload()
  }

  return (
    <main role="alert" className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-2xl">{tr('Ada yang tidak beres')}</h1>
      <p className="text-muted">{tr('Halaman ini gagal dibuka. Data kamu tidak dihapus. Unduh salinannya kalau masalah berulang.')}</p>
      <Button onClick={reload}>{tr('Muat ulang')}</Button>
      <Button variant="secondary" onClick={home}>{tr('Ke Beranda')}</Button>
      <Button variant="secondary" onClick={downloadRawData}>{tr('Unduh data')}</Button>
    </main>
  )
}
