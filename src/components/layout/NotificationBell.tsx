import { useStreakRisk } from '../../hooks/useStreakRisk'
import { warningText } from '../../lib/streak'
import { tr } from '../../lib/i18n'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../../context/SettingsContext'
import { useWorkouts } from '../../hooks/useWorkouts'
import { relativeDay } from '../../lib/dates'
import { unlocks } from '../../lib/comparison'
import { allRecords, KIND_LABELS } from '../../lib/records'
import { formatWeight } from '../../lib/units'
import { Icon } from '../ui/Icon'
import { Illustration } from '../ui/Illustration'
import { Modal } from '../ui/Modal'

export function NotificationBell() {
  const history = useWorkouts()
  const { settings, update } = useSettings()
  const [open, setOpen] = useState(false)
  const items = useMemo(() => {
    const byId = new Map(history.map((w) => [w.id, w]))
    const records = allRecords(history).map((record) => {
      const workout = byId.get(record.workoutId)!
      const exercise = workout.exercises.find((e) => e.exerciseId === record.exerciseId)!
      return {
        key: `${record.workoutId}-${record.exerciseId}-${record.kind}`,
        to: `/riwayat/${record.workoutId}`,
        title: exercise.exerciseName,
        detail: `${KIND_LABELS[record.kind]} ${formatWeight(record.value, settings.unit)}`,
        item: undefined,
        startedAt: workout.startedAt,
        endedAt: workout.endedAt,
      }
    })
    const objects = unlocks(history).map(({ item, workout }) => ({
      key: `benda-${item.id}`,
      to: '/koleksi',
      title: tr('Koleksi baru: {0}', item.name),
      detail: tr('Total angkatan melewati {0}', formatWeight(item.weightKg, settings.unit)),
      item,
      startedAt: workout.startedAt,
      endedAt: workout.endedAt,
    }))
    // Pada sesi yang sama, benda baru ditaruh di atas rekor.
    return [...objects.reverse(), ...records.reverse()].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 10)
  }, [history, settings.unit])
  const unseen = items.some((item) => item.endedAt > (settings.notificationsSeenAt ?? ''))

  const atRisk = useStreakRisk()
  const alert = unseen || atRisk

  return (
    <>
      <button
        type="button"
        aria-label={alert ? tr('Notifikasi, ada yang baru') : tr('Notifikasi')}
        onClick={() => {
          setOpen(true)
          update({ notificationsSeenAt: new Date().toISOString() })
        }}
        className="relative flex size-11 items-center justify-center rounded-full hover:bg-raised"
      >
        <Icon name="bell" />
        {alert && <span aria-hidden="true" className="absolute top-2 right-2 size-2.5 rounded-full bg-accent" />}
      </button>
      {open && (
        <Modal title={tr('Notifikasi')} onClose={() => setOpen(false)}>
          {atRisk && (
            <Link to="/sesi" onClick={() => setOpen(false)} className="mt-3 flex min-h-14 items-center gap-3 rounded-2xl bg-accent/10 p-3">
              <Icon name="bolt" className="text-accent-ink" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{warningText().title}</span>
                <span className="block text-xs text-muted">{warningText().body}</span>
              </span>
            </Link>
          )}
          {items.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{tr('Belum ada rekor atau koleksi baru. Keduanya muncul setelah kamu mencatat latihan.')}</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {items.map((entry) => (
                <li key={entry.key}>
                  <Link to={entry.to} onClick={() => setOpen(false)} className="flex min-h-14 items-center gap-3 py-2">
                    <span className="flex size-8 shrink-0 items-center justify-center text-accent-ink">
                      {entry.item ? <Illustration item={entry.item} className="size-8" /> : <Icon name="trophy" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold">{entry.title}</span>
                      <span className="block text-xs text-muted">{entry.detail} • {relativeDay(entry.startedAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
    </>
  )
}
