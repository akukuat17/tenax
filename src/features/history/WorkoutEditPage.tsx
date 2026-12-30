import { Dropdown } from '../../components/ui/Dropdown'
import { tr } from '../../lib/i18n'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { FIELD } from '../../components/ui/fields'
import { Icon } from '../../components/ui/Icon'
import { Stepper } from '../../components/ui/Stepper'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useWorkouts } from '../../hooks/useWorkouts'
import { dayKey } from '../../lib/dates'
import { newSet } from '../../lib/session'
import { fromKg, toKg } from '../../lib/units'
import { workoutRepository } from '../../storage/repositories/workoutRepository'
import type { SetType, Workout, WorkoutExercise, WorkoutSet } from '../../types'
import { DecimalInput } from '../session/DecimalInput'

export function WorkoutEditPage() {
  const { id } = useParams()
  const workout = useWorkouts().find((w) => w.id === id)
  if (!workout) {
    return <EmptyState title={tr('Latihan tidak ditemukan')} message={tr('Mungkin sudah dihapus.')} action={<Link to="/riwayat" className="inline-flex min-h-11 items-center font-bold text-accent-ink">{tr('Ke riwayat')}</Link>} />
  }
  return <Editor key={workout.id} workout={workout} />
}

const toLocalInput = (iso: string) => {
  const d = new Date(iso)
  return `${dayKey(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function Editor({ workout }: { workout: Workout }) {
  const { unit } = useSettings().settings
  const toast = useToast()
  const navigate = useNavigate()
  const [name, setName] = useState(workout.name)
  const [start, setStart] = useState(() => toLocalInput(workout.startedAt))
  const [minutes, setMinutes] = useState(() => Math.max(1, Math.round((Date.parse(workout.endedAt) - Date.parse(workout.startedAt)) / 60000)))
  const [exercises, setExercises] = useState<WorkoutExercise[]>(workout.exercises)
  const [removing, setRemoving] = useState<{ exerciseId: string; setId?: string } | null>(null)
  const [error, setError] = useState('')
  const [initial] = useState(() => JSON.stringify([name, start, minutes, exercises]))
  const saved = useRef(false)
  const blocker = useBlocker(() => !saved.current && JSON.stringify([name, start, minutes, exercises]) !== initial)
  const back = `/riwayat/${workout.id}`

  const patchSet = (exerciseId: string, setId: string, patch: Partial<WorkoutSet>) =>
    setExercises((list) =>
      list.map((e) => (e.id === exerciseId ? { ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)) } : e)),
    )

  const confirmRemove = () => {
    if (!removing) return
    setExercises((list) =>
      list.flatMap((e) => {
        if (e.id !== removing.exerciseId) return [e]
        return removing.setId ? [{ ...e, sets: e.sets.filter((s) => s.id !== removing.setId) }] : []
      }),
    )
    setRemoving(null)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const startedAt = new Date(start)
    if (Number.isNaN(startedAt.getTime())) return setError(tr('Tanggal dan jam belum lengkap.'))
    if (startedAt.getTime() > Date.now()) return setError(tr('Waktu mulai tidak boleh di masa depan.'))
    const kept = exercises.filter((e) => e.sets.length > 0)
    if (kept.length === 0) return setError(tr('Sisakan minimal satu set. Untuk membuang semuanya, hapus latihan dari halaman detail.'))
    if (kept.some((e) => e.sets.some((s) => !s.reps))) return setError(tr('Semua set harus punya repetisi atau durasi.'))
    try {
      workoutRepository.save({
        ...workout,
        name: name.trim() || tr('Latihan bebas'),
        startedAt: startedAt.toISOString(),
        endedAt: new Date(startedAt.getTime() + minutes * 60000).toISOString(),
        exercises: kept,
      })
    } catch (failure) {
      return setError((failure as Error).message)
    }
    saved.current = true
    toast(tr('Perubahan disimpan'))
    navigate(back, { replace: true })
  }

  return (
    <form onSubmit={submit} noValidate>
      <Link to={back} className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-xl px-2 font-semibold text-muted">
        <Icon name="back" />{' '}{tr('Batal')}
      </Link>
      <h1 className="font-display text-2xl">{tr('Ubah riwayat latihan')}</h1>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-semibold text-muted">
          {tr('Nama')}
          <input className={`${FIELD} mt-1`} value={name} maxLength={50} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block text-sm font-semibold text-muted">
          {tr('Waktu mulai')}
          <input type="datetime-local" className={`${FIELD} mt-1`} value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <Stepper label={tr('Durasi (menit)')} value={minutes} min={1} max={600} step={5} onChange={setMinutes} />
      </div>

      <div className="mt-4 space-y-3">
        {exercises.map((exercise) => (
          <section key={exercise.id} className="rounded-2xl border border-line bg-surface p-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold">{exercise.exerciseName}</h2>
              <button type="button" aria-label={tr('Hapus {0}', exercise.exerciseName)} className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-raised text-danger" onClick={() => setRemoving({ exerciseId: exercise.id })}><Icon name="trash" /></button>
            </div>
            <ol className="mt-2 space-y-1.5">
              {exercise.sets.map((set, i) => (
                <li key={set.id} className="grid grid-cols-[minmax(0,1fr)_4.5rem_4rem_2.75rem] items-center gap-1.5">
                  <Dropdown<SetType>
                    label={tr('Tipe set {0}', i + 1)}
                    className={`${FIELD} !px-2 !text-sm`}
                    value={set.type}
                    options={[
                      { value: 'pemanasan', label: tr('Pemanasan') },
                      { value: 'normal', label: tr('Normal') },
                      { value: 'drop', label: tr('Drop set') },
                      { value: 'gagal', label: tr('Gagal') },
                    ]}
                    onChange={(type) => patchSet(exercise.id, set.id, { type })}
                  />
                  <DecimalInput decimals label={tr('Beban set {0} ({1})', i + 1, unit)} placeholder={unit} value={set.weightKg === null ? null : fromKg(set.weightKg, unit)} onChange={(v) => patchSet(exercise.id, set.id, { weightKg: v === null ? null : toKg(v, unit) })} />
                  <DecimalInput label={tr('{0} set {1}', exercise.measure === 'detik' ? tr('Detik') : tr('Repetisi'), i + 1)} placeholder={exercise.measure === 'detik' ? tr('dtk') : 'rep'} value={set.reps} onChange={(reps) => patchSet(exercise.id, set.id, { reps })} />
                  <button type="button" aria-label={tr('Hapus set {0}', i + 1)} className="flex size-11 items-center justify-center rounded-xl bg-raised text-danger" onClick={() => setRemoving({ exerciseId: exercise.id, setId: set.id })}><Icon name="trash" /></button>
                </li>
              ))}
            </ol>
            <Button variant="secondary" className="mt-2 w-full" onClick={() => setExercises((list) => list.map((e) => (e.id === exercise.id ? { ...e, sets: [...e.sets, { ...newSet(), completed: true }] } : e)))}>
              {tr('+ Tambah set')}
            </Button>
          </section>
        ))}
      </div>

      {error && <p role="alert" className="mt-3 font-semibold text-danger">{error}</p>}
      <Button type="submit" className="mt-4 w-full">{tr('Simpan perubahan')}</Button>

      {removing && (
        <ConfirmDialog
          title={removing.setId ? tr('Hapus set?') : tr('Hapus latihan?')}
          message={tr('Berlaku setelah perubahan disimpan.')}
          confirmLabel={tr('Hapus')}
          onConfirm={confirmRemove}
          onCancel={() => setRemoving(null)}
        />
      )}
      {blocker.state === 'blocked' && (
        <ConfirmDialog title={tr('Buang perubahan?')} message={tr('Perubahan belum disimpan.')} confirmLabel={tr('Buang')} onConfirm={() => blocker.proceed()} onCancel={() => blocker.reset()} />
      )}
    </form>
  )
}
