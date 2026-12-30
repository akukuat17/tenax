import { LOCALE, tr } from '../../lib/i18n'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { useSettings } from '../../context/SettingsContext'
import { useWorkouts } from '../../hooks/useWorkouts'
import { formatDate } from '../../lib/dates'
import { KIND_LABELS, recordsIn } from '../../lib/records'
import { completedSetCount, workoutVolume } from '../../lib/stats'
import { formatDuration } from '../../lib/time'
import { formatWeight } from '../../lib/units'
import type { WorkoutSet } from '../../types'
import { DeleteWorkoutDialog } from './DeleteWorkoutDialog'

const TYPE_LABEL: Record<WorkoutSet['type'], string> = { pemanasan: tr('Pemanasan'), normal: '', drop: tr('Drop set'), gagal: tr('Gagal') }

export function WorkoutDetailSheet() {
  const { id } = useParams()
  const history = useWorkouts()
  const { unit } = useSettings().settings
  const navigate = useNavigate()
  const { search } = useLocation()
  const [deleting, setDeleting] = useState(false)
  const workout = history.find((w) => w.id === id)
  const close = () => navigate({ pathname: '/riwayat', search }, { replace: true })

  if (!workout) {
    return (
      <Modal title={tr('Latihan tidak ditemukan')} onClose={close}>
        <p className="mt-2 text-sm text-muted">{tr('Mungkin sudah dihapus.')}</p>
      </Modal>
    )
  }
  const records = recordsIn(workout, history)
  const time = new Date(workout.startedAt).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })

  return (
    <Modal
      title={workout.name}
      onClose={close}
      eyebrow={<span className="text-xs font-extrabold text-accent-ink uppercase">{formatDate(workout.startedAt)} • {time}</span>}
    >
      <p className="mt-1 text-sm text-muted">
        {formatDuration(workout.startedAt, workout.endedAt)} • {completedSetCount(workout)}{' '}{tr('set •')}{' '}
        {formatWeight(workoutVolume(workout), unit)}
      </p>

      <div className="mt-3 space-y-2">
        {workout.exercises.map((exercise) => {
          let number = 0
          const mine = records.filter((r) => r.exerciseId === exercise.exerciseId)
          return (
            <section key={exercise.id} className="rounded-2xl bg-raised/60 p-3">
              <h3 className="text-sm font-extrabold">{exercise.exerciseName}</h3>
              {mine.length > 0 && (
                <p className="mt-1 flex items-start gap-1 text-xs font-bold text-accent-ink">
                  <Icon name="trophy" className="size-4" /> {mine.map((r) => KIND_LABELS[r.kind]).join(', ')}
                </p>
              )}
              <ol className="mt-1">
                {exercise.sets.map((set) => (
                  <li key={set.id} className="flex gap-3 py-0.5 text-sm tabular-nums">
                    <span className="w-5 text-muted">{set.type === 'pemanasan' ? 'P' : ++number}</span>
                    <span className="flex-1 font-bold">
                      {set.weightKg ? `${formatWeight(set.weightKg, unit)} × ` : ''}
                      {set.reps}
                      {exercise.measure === 'detik' ? tr(' detik') : set.weightKg ? '' : tr(' repetisi')}
                    </span>
                    <span className="text-xs text-muted">{TYPE_LABEL[set.type]}</span>
                  </li>
                ))}
              </ol>
            </section>
          )
        })}
      </div>

      <Link to={`/bagikan/${workout.id}`} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-raised font-extrabold">
        <Icon name="share" className="size-5" />{' '}{tr('Bagikan Ulang')}
      </Link>
      <div className="mt-2 flex gap-2">
        <Link to={`/riwayat/${workout.id}/ubah`} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent font-extrabold text-on-accent">
          <Icon name="edit" className="size-5" />{' '}{tr('Ubah Sesi')}
        </Link>
        <button type="button" aria-label={tr('Hapus sesi')} onClick={() => setDeleting(true)} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-raised text-danger">
          <Icon name="trash" />
        </button>
      </div>
      {deleting && <DeleteWorkoutDialog id={workout.id} onClose={() => setDeleting(false)} onDeleted={close} />}
    </Modal>
  )
}
