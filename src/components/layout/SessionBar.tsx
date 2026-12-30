import { tr } from '../../lib/i18n'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { useNow } from '../../hooks/useNow'
import { useSession } from '../../hooks/useSession'
import { signalRestDone } from '../../lib/alert'
import { formatClock } from '../../lib/time'
import type { ActiveSession } from '../../types'

/** Menempel di bawah layar: timer istirahat, atau penanda sesi saat berada di halaman lain. */
export function SessionBar() {
  const { session } = useSession()
  return session ? <Bar session={session} /> : null
}

function Bar({ session }: { session: ActiveSession }) {
  const { update } = useSession()
  const { pathname } = useLocation()
  const toast = useToast()
  const now = useNow(250)
  const timer = session.restTimer
  const left = timer ? Math.min(timer.totalSeconds, Math.ceil((timer.endsAt - now) / 1000)) : 0

  useEffect(() => {
    if (!timer || left > 0) return
    // Timer yang sudah lama lewat (misalnya setelah halaman dibuka lagi) tidak perlu berbunyi.
    if (now - timer.endsAt < 5000) {
      signalRestDone()
      toast(tr('Istirahat selesai. Lanjut set berikutnya!'))
    }
    update((s) => ({ ...s, restTimer: null }))
  }, [timer, left, now, toast, update])

  const onPage = pathname === '/sesi'
  if (!timer && onPage) return null

  const adjust = (seconds: number) =>
    update((s) =>
      s.restTimer
        ? { ...s, restTimer: { endsAt: s.restTimer.endsAt + seconds * 1000, totalSeconds: Math.max(1, s.restTimer.totalSeconds + seconds) } }
        : s,
    )
  const button = 'min-h-11 min-w-11 rounded-xl bg-surface px-3 text-sm font-bold'

  return (
    <>
    {/* Ruang kosong supaya isi paling bawah bisa digulir ke atas bilah ini. */}
    <div aria-hidden="true" className="h-24" />
    <div role="region" aria-label={tr('Timer dan sesi')} className="fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 px-3 lg:bottom-4">
        <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-accent bg-raised shadow-xl">
          {timer && (
            <div className="h-1 bg-accent" style={{ width: `${Math.min(100, Math.max(0, (left / timer.totalSeconds) * 100))}%` }} />
          )}
          <div className="flex items-center gap-2 p-2 pl-4">
            <Link to="/sesi" className="flex min-h-11 flex-1 flex-col justify-center">
              <span className="text-xs text-muted">{timer ? tr('Istirahat') : tr('Sesi berjalan')}</span>
              <span className="font-display text-lg leading-none tabular-nums">
                {timer ? formatClock(left) : formatClock((now - Date.parse(session.startedAt)) / 1000)}
              </span>
            </Link>
            {timer ? (
              <>
                <button type="button" className={button} onClick={() => adjust(-15)}>−15</button>
                <button type="button" className={button} onClick={() => adjust(15)}>+15</button>
                <button type="button" className={button} onClick={() => update((s) => ({ ...s, restTimer: null }))}>{tr('Lewati')}</button>
              </>
            ) : (
              <Link to="/sesi" className="inline-flex min-h-11 items-center rounded-xl bg-accent px-4 font-bold text-on-accent">{tr('Lanjutkan')}</Link>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
