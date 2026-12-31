import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { BUILT_IN_EXERCISES } from '../../data/exercises'
import { downloadAll, savedCount } from '../../lib/animasi'
import { tr } from '../../lib/i18n'

const IDS = BUILT_IN_EXERCISES.flatMap((e) => (e.animationId ? [e.animationId] : []))

export function OfflineCard() {
  const { figure } = useSettings().settings
  const toast = useToast()
  const [saved, setSaved] = useState(0)
  const [busy, setBusy] = useState(false)
  const request = useRef<AbortController | null>(null)

  useEffect(() => {
    let alive = true
    savedCount(figure).then((count) => alive && setSaved(count)).catch(() => undefined)
    return () => {
      alive = false
      // Ganti model atau pindah halaman menghentikan unduhan.
      request.current?.abort()
      setBusy(false)
    }
  }, [figure])

  const start = async () => {
    const controller = (request.current = new AbortController())
    setBusy(true)
    try {
      await downloadAll(figure, IDS, (done) => !controller.signal.aborted && setSaved((now) => Math.max(now, done)), controller.signal)
    } catch {
      if (!controller.signal.aborted) {
        controller.abort()
        toast(tr('Unduhan gagal. Periksa koneksi dan ruang penyimpanan, lalu coba lagi.'))
      }
    }
    if (request.current === controller) setBusy(false)
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-extrabold">{tr('Animasi offline')}</h2>
          <p className="text-xs text-muted" aria-live="polite">{tr('{0} dari {1} tersimpan', saved, IDS.length)}</p>
        </div>
        {busy ? (
          <Button variant="secondary" className="text-sm" onClick={() => { request.current?.abort(); setBusy(false) }}>{tr('Berhenti')}</Button>
        ) : saved < IDS.length && (
          <Button variant="secondary" className="text-sm" onClick={start}>{tr('Unduh semua')}</Button>
        )}
      </div>
      <progress className="mt-2 h-1.5 w-full" style={{ accentColor: 'var(--accent)' }} max={IDS.length} value={saved} aria-label={tr('Animasi offline')} />
      <p className="mt-1 text-xs text-muted">{tr('Tanpa diunduh pun tiap animasi tersimpan sesudah pernah dibuka. Semuanya sekitar 180 MB untuk satu model, sebaiknya pakai Wi-Fi.')}</p>
    </Card>
  )
}
