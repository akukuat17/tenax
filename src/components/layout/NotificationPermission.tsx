import { useState } from 'react'
import { tr } from '../../lib/i18n'
import { notificationState } from '../../lib/streak'

/** Tombol izin notifikasi; browser hanya mau menanyakan setelah diketuk. */
export function NotificationPermissionButton() {
  const [state, setState] = useState(notificationState)
  if (state === 'granted') return <span className="text-sm font-bold text-accent-ink">{tr('Aktif')}</span>
  if (state === 'denied') return <span className="max-w-40 text-right text-xs text-muted">{tr('Diblokir. Izinkan lewat setelan browser.')}</span>
  if (state === 'tidak-didukung') return <span className="text-xs text-muted">{tr('Tidak didukung di sini')}</span>
  return (
    <button
      type="button"
      onClick={() => void Notification.requestPermission().then(setState)}
      className="min-h-11 rounded-full bg-accent px-4 text-sm font-extrabold text-on-accent"
    >
      {tr('Aktifkan')}
    </button>
  )
}
