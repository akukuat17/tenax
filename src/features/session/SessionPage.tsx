import { tr } from '../../lib/i18n'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { ThemeButton } from '../../components/layout/ThemeButton'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { FIELD } from '../../components/ui/fields'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { Stepper } from '../../components/ui/Stepper'
import { TEMPLATES } from '../../data/templates'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { useNow } from '../../hooks/useNow'
import { useRoutines } from '../../hooks/useRoutines'
import { useSession } from '../../hooks/useSession'
import { useStartSession } from '../../hooks/useStartSession'
import { RoutinePreview } from '../routines/RoutinePreview'
import { useWakeLock } from '../../hooks/useWakeLock'
import { useWorkouts } from '../../hooks/useWorkouts'
import { primeAudio } from '../../lib/alert'
import { KIND_LABELS, liveRecords } from '../../lib/records'
import { LIMITS, move, restSummary } from '../../lib/routine'
import { finishSession, matchPrevious, newSet, newWorkoutExercise, previousSets } from '../../lib/session'
import { completedSetCount, workoutVolume } from '../../lib/stats'
import { formatClock } from '../../lib/time'
import { formatWeight } from '../../lib/units'
import { workoutRepository } from '../../storage/repositories/workoutRepository'
import { CATEGORIES, type ActiveSession, type Routine, type WorkoutExercise, type WorkoutSet } from '../../types'
import { ExercisePicker } from '../exercises/ExercisePicker'
import { SET_GRID, SetRow } from './SetRow'

export function SessionPage() {
  const { session } = useSession()
  return session ? <Active session={session} /> : <Start />
}

function Start() {
  const routines = useRoutines()
  const start = useStartSession()
  const [preview, setPreview] = useState<Routine | null>(null)
  return (
    <>
      <PageHeader title={tr('Mulai Latihan')} />
      <Button className="mt-1 min-h-14 w-full" onClick={() => start(null)}><Icon name="plus" />{' '}{tr('Mulai latihan kosong')}</Button>
      <h2 className="mt-6 font-extrabold">{tr('Dari rutinitas')}</h2>
      {routines.length === 0 ? (
        <div className="mt-2">
          <EmptyState
            title={tr('Belum ada rutinitas')}
            message={tr('Buat rutinitas supaya sesi berikutnya tinggal sekali ketuk.')}
            action={<Link to="/rutinitas/baru" className="inline-flex min-h-11 items-center font-bold text-accent-ink">{tr('Buat rutinitas')}</Link>}
          />
        </div>
      ) : (
        <ul className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
          {routines.map((routine) => (
            <li key={routine.id} className="border-b border-line">
              <button type="button" aria-label={tr('Lihat {0}', routine.name)} onClick={() => setPreview(routine)} className="flex w-full items-center gap-3 py-3 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-extrabold">{routine.name}</span>
                  <span className="text-xs text-muted">{routine.exercises.length}{' '}{tr('gerakan •')}{' '}{restSummary(routine)}</span>
                </span>
                <Icon name="chevron" className="size-5 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {preview && <RoutinePreview routine={preview} onClose={() => setPreview(null)} />}
    </>
  )
}

type Pending =
  | { kind: 'set'; exerciseId: string; setId: string }
  | { kind: 'latihan'; exerciseId: string; name: string }
  | { kind: 'ganti'; exerciseId: string; name: string }
  | { kind: 'buang' }
  | { kind: 'selesai'; unchecked: number }

function Active({ session }: { session: ActiveSession }) {
  const { update, setSession } = useSession()
  useWakeLock(useSettings().settings.keepAwake)
  const history = useWorkouts()
  const exercises = useExercises()
  const { settings } = useSettings()
  const toast = useToast()
  const navigate = useNavigate()
  const now = useNow(1000)
  const [picking, setPicking] = useState(false)
  const [swapping, setSwapping] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  // undefined = ikuti gerakan pertama yang belum tuntas; null = semua dilipat.
  const [opened, setOpened] = useState<string | null | undefined>(undefined)
  const routine = [...useRoutines(), ...TEMPLATES].find((r) => r.id === session.routineId)
  const isDone = (e: WorkoutExercise) => e.sets.length > 0 && e.sets.every((set) => set.completed)
  const openId = opened === undefined ? session.exercises.find((e) => !isDone(e))?.id : opened
  const left = session.restTimer
    ? Math.min(session.restTimer.totalSeconds, Math.max(0, Math.ceil((session.restTimer.endsAt - now) / 1000)))
    : 0
  const [pending, setPending] = useState<Pending | null>(null)

  const patchExercise = (id: string, change: (exercise: WorkoutExercise) => WorkoutExercise) =>
    update((s) => ({ ...s, exercises: s.exercises.map((e) => (e.id === id ? change(e) : e)) }))

  const patchSet = (exerciseId: string, setId: string, patch: Partial<WorkoutSet>) =>
    patchExercise(exerciseId, (e) => ({ ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)) }))

  const toggle = (exercise: WorkoutExercise, set: WorkoutSet, previous?: WorkoutSet) => {
    if (set.completed) return patchSet(exercise.id, set.id, { completed: false })
    // Kolom kosong diisi dari sesi sebelumnya atau target, supaya cukup sekali ketuk.
    const reps = set.reps ?? previous?.reps ?? exercise.targetReps ?? null
    if (!reps) return toast(exercise.measure === 'detik' ? tr('Isi durasinya dulu.') : tr('Isi repetisinya dulu.'))
    const done: WorkoutSet = { ...set, reps, weightKg: set.weightKg ?? previous?.weightKg ?? null, completed: true }
    primeAudio()
    const next = session.exercises.map((e) =>
      e.id === exercise.id ? { ...e, sets: e.sets.map((s) => (s.id === set.id ? done : s)) } : e,
    )
    update((s) => ({
      ...s,
      exercises: next,
      restTimer:
        exercise.restSeconds > 0
          ? { endsAt: Date.now() + exercise.restSeconds * 1000, totalSeconds: exercise.restSeconds }
          : s.restTimer,
    }))
    const broken = liveRecords(exercise.exerciseId, set.id, next, history)
    if (broken.length > 0) {
      toast(tr('🏆 Rekor baru {0}: {1}', exercise.exerciseName, broken.map((k) => KIND_LABELS[k].toLowerCase()).join(tr(' dan '))))
    }
  }

  const finish = () => {
    const workout = finishSession(session)
    try {
      workoutRepository.save(workout)
    } catch (error) {
      setPending(null)
      return toast((error as Error).message)
    }
    setSession(null)
    navigate(`/selesai/${workout.id}`, { replace: true })
  }

  const askFinish = () => {
    if (completedSetCount(session) === 0) return toast(tr('Centang minimal satu set dulu.'))
    const total = session.exercises.reduce((sum, e) => sum + e.sets.length, 0)
    setPending({ kind: 'selesai', unchecked: total - completedSetCount(session) })
  }

  const target = session.exercises.find((e) => e.id === swapping)

  // Set yang sudah dicentang akan hilang, jadi ditanyakan dulu.
  const askSwap = (e: WorkoutExercise) =>
    e.sets.some((set) => set.completed) ? setPending({ kind: 'ganti', exerciseId: e.id, name: e.exerciseName }) : setSwapping(e.id)

  const confirm = () => {
    if (!pending) return
    if (pending.kind === 'selesai') return finish()
    if (pending.kind === 'ganti') setSwapping(pending.exerciseId)
    if (pending.kind === 'buang') setSession(null)
    if (pending.kind === 'latihan') update((s) => ({ ...s, exercises: s.exercises.filter((e) => e.id !== pending.exerciseId) }))
    if (pending.kind === 'set') patchExercise(pending.exerciseId, (e) => ({ ...e, sets: e.sets.filter((s) => s.id !== pending.setId) }))
    setPending(null)
  }

  const dialog = pending && {
    set: { title: tr('Hapus set?'), message: tr('Isi set ini akan hilang.'), label: tr('Hapus') },
    latihan: { title: tr('Hapus latihan?'), message: pending.kind === 'latihan' ? tr('"{0}" dan semua setnya akan dikeluarkan dari sesi.', pending.name) : '', label: tr('Hapus') },
    ganti: { title: tr('Ganti latihan?'), message: pending.kind === 'ganti' ? tr('Set yang sudah dicentang untuk "{0}" akan dihapus.', pending.name) : '', label: tr('Ganti') },
    buang: { title: tr('Buang sesi?'), message: tr('Seluruh catatan sesi ini akan hilang.'), label: tr('Buang') },
    selesai: {
      title: tr('Selesaikan latihan?'),
      message: pending.kind === 'selesai' && pending.unchecked > 0 ? tr('{0} set belum dicentang dan tidak akan disimpan.', pending.unchecked) : tr('Latihan akan disimpan ke riwayat.'),
      label: tr('Selesai'),
    },
  }[pending.kind]

  const iconButton = 'flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-raised disabled:opacity-40'

  return (
    <div className="pb-20">
      <header className="bg-obsidian -mx-5 -mt-2 rounded-b-[2rem] px-5 pt-3 pb-5 text-white lg:mx-0 lg:mt-0 lg:rounded-3xl">
        <div className="flex items-center justify-between">
          <button type="button" aria-label={tr('Kembali')} onClick={() => navigate('/')} className="-ml-2 flex size-11 items-center justify-center rounded-full">
            <Icon name="back" />
          </button>
          <div className="flex gap-1">
            <ThemeButton className="bg-white/10 text-accent" />
            <button type="button" aria-label={tr('Opsi sesi')} onClick={() => setMenuOpen(true)} className="flex size-11 items-center justify-center rounded-full">
              <Icon name="more" />
            </button>
          </div>
        </div>
        <div className="mt-2 flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            {routine?.category && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/20 px-3 py-1 text-[0.6875rem] font-extrabold text-accent">
                <Icon name="bolt" className="size-3.5" /> {CATEGORIES[routine.category]}
              </span>
            )}
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight break-words">{session.name.trim() || tr('Latihan bebas')}</h1>
            <p className="text-xs text-muted">{routine?.description || tr('Catat beban & repetisi tiap set secara cepat.')}</p>
          </div>
          {session.restTimer && (
            <div role="timer" aria-label={tr('Sisa istirahat')} className="flex size-16 shrink-0 flex-col items-center justify-center rounded-full bg-accent text-on-accent">
              <span className="text-sm font-extrabold tabular-nums">{formatClock(left)}</span>
              <span className="text-[0.5625rem] font-extrabold uppercase">{tr('Istirahat')}</span>
            </div>
          )}
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 text-xs font-bold tabular-nums">
          <span className="inline-flex items-center gap-1 text-accent">
            <Icon name="timer" className="size-4" /> {formatClock((now - Date.parse(session.startedAt)) / 1000)}
          </span>
          <span aria-hidden="true">•</span>
          <span>{formatWeight(workoutVolume(session), settings.unit)}</span>
          <span aria-hidden="true">•</span>
          <span>{completedSetCount(session)}{' '}{tr('set selesai')}</span>
        </p>
      </header>

      <div className="mt-5 flex items-baseline justify-between">
        <h2 className="font-extrabold">{tr('Daftar Gerakan')}</h2>
        <span className="text-xs text-muted">{session.exercises.length}{' '}{tr('Gerakan')}</span>
      </div>

      <div className="mt-3 space-y-3">
        {session.exercises.map((exercise, index) => {
          const previous = matchPrevious(exercise.sets, previousSets(history, exercise.exerciseId))
          const open = exercise.id === openId
          const done = isDone(exercise)
          let number = 0
          return (
            <section key={exercise.id} className="rounded-3xl border border-line bg-surface p-3">
              <div className="flex items-center gap-1">
              <button type="button" aria-expanded={open} onClick={() => setOpened(open ? null : exercise.id)} className="flex min-h-12 w-full items-center gap-3 text-left">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-raised text-sm font-extrabold">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold break-words">{exercise.exerciseName}</span>
                  <span className="block text-xs text-muted">{exercise.sets.length}{' '}{tr('set • Istirahat')}{' '}{exercise.restSeconds}{' '}{tr('dtk')}</span>
                </span>
                <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${done ? 'bg-accent text-on-accent' : 'border-2 border-line'}`}>
                  {done && <Icon name="check" className="size-4" />}
                  <span className="sr-only">{done ? tr('Tuntas') : tr('Belum tuntas')}</span>
                </span>
              </button>
              <button type="button" className={iconButton} aria-label={tr('Ganti {0}', exercise.exerciseName)} onClick={() => askSwap(exercise)}><Icon name="swap" /></button>
              </div>

              {open && (
                <>
                  <div aria-hidden="true" className={`${SET_GRID} mt-3 text-center text-[0.625rem] font-extrabold tracking-wider text-muted uppercase`}>
                    <span>{tr('Set')}</span>
                    <span>{tr('Sblmnya')}</span>
                    <span>{settings.unit}</span>
                    <span>{exercise.measure === 'detik' ? tr('Dtk') : tr('Rep')}</span>
                    <span>{tr('OK')}</span>
                  </div>
                  <ol className="mt-2 space-y-1.5">
                    {exercise.sets.map((set, i) => {
                      if (set.type !== 'pemanasan') number++
                      return (
                        <SetRow
                          key={set.id}
                          set={set}
                          number={set.type === 'pemanasan' ? i + 1 : number}
                          previous={previous[i]}
                          measure={exercise.measure}
                          targetReps={exercise.targetReps}
                          onChange={(patch) => patchSet(exercise.id, set.id, patch)}
                          onToggle={() => toggle(exercise, set, previous[i])}
                          onRemove={() => setPending({ kind: 'set', exerciseId: exercise.id, setId: set.id })}
                        />
                      )
                    })}
                  </ol>
                  <Button variant="secondary" className="mt-2 w-full text-sm" onClick={() => patchExercise(exercise.id, (e) => ({ ...e, sets: [...e.sets, newSet()] }))}>
                    <Icon name="plus" className="size-5" />{' '}{tr('Tambah set')}
                  </Button>
                  <div className="mt-2 flex gap-2">
                    <Link to={`/latihan/${exercise.exerciseId}`} className="inline-flex min-h-11 flex-1 items-center rounded-xl px-2 text-xs font-bold text-accent-ink">{tr('Lihat instruksi')}</Link>
                    <button type="button" className={iconButton} disabled={index === 0} aria-label={tr('Naikkan {0}', exercise.exerciseName)} onClick={() => update((s) => ({ ...s, exercises: move(s.exercises, index, index - 1) }))}><Icon name="up" /></button>
                    <button type="button" className={iconButton} disabled={index === session.exercises.length - 1} aria-label={tr('Turunkan {0}', exercise.exerciseName)} onClick={() => update((s) => ({ ...s, exercises: move(s.exercises, index, index + 1) }))}><Icon name="down" /></button>
                    <button type="button" className={`${iconButton} text-danger`} aria-label={tr('Hapus {0}', exercise.exerciseName)} onClick={() => setPending({ kind: 'latihan', exerciseId: exercise.id, name: exercise.exerciseName })}><Icon name="trash" /></button>
                  </div>
                  <details className="mt-1">
                    <summary className="flex min-h-11 items-center px-2 text-xs font-bold text-muted">{tr('Atur waktu istirahat')}</summary>
                    <Stepper label={tr('Istirahat (detik)')} value={exercise.restSeconds} {...LIMITS.rest} onChange={(restSeconds) => patchExercise(exercise.id, (e) => ({ ...e, restSeconds }))} />
                  </details>
                </>
              )}
            </section>
          )
        })}
      </div>

      {session.exercises.length === 0 && (
        <div className="mt-3">
          <EmptyState title={tr('Belum ada latihan')} message={tr('Tambahkan gerakan pertama untuk mulai mencatat.')} />
        </div>
      )}
      <Button variant="secondary" className="mt-3 w-full" onClick={() => setPicking(true)}><Icon name="plus" />{' '}{tr('Tambah latihan')}</Button>
      <Button className="mt-3 min-h-12 w-full" onClick={askFinish}>
        {tr('Selesai Latihan')}{' '}<Icon name="arrowForward" className="size-5" />
      </Button>

      {menuOpen && (
        <Modal title={tr('Opsi sesi')} onClose={() => setMenuOpen(false)}>
          <label className="mt-3 block text-sm font-bold">
            {tr('Nama sesi')}
            <input className={`${FIELD} mt-1 font-normal`} value={session.name} maxLength={50} onChange={(e) => update((s) => ({ ...s, name: e.target.value }))} />
          </label>
          <Button
            variant="danger"
            className="mt-4 w-full"
            onClick={() => {
              setMenuOpen(false)
              setPending({ kind: 'buang' })
            }}
          >
            {tr('Buang sesi')}
          </Button>
        </Modal>
      )}
      {picking && (
        <ExercisePicker
          exercises={exercises}
          onClose={() => setPicking(false)}
          onAdd={(selected) => {
            setOpened(undefined)
            update((s) => ({
              ...s,
              exercises: [...s.exercises, ...selected.map((e) => newWorkoutExercise(e, settings.defaultRestSeconds))],
            }))
            setPicking(false)
          }}
        />
      )}
      {target && (
        <ExercisePicker
          exercises={exercises}
          replace={exercises.find((e) => e.id === target.exerciseId)}
          onClose={() => setSwapping(null)}
          onAdd={([next]) => {
            const keep = next.measure === target.measure ? target.targetReps : undefined
            const fresh = newWorkoutExercise(next, target.restSeconds, target.sets.length, keep)
            fresh.sets = fresh.sets.map((set, i) => ({ ...set, type: target.sets[i].type }))
            patchExercise(target.id, () => ({ ...fresh, id: target.id }))
            setSwapping(null)
          }}
        />
      )}
      {dialog && (
        <ConfirmDialog title={dialog.title} message={dialog.message} confirmLabel={dialog.label} onConfirm={confirm} onCancel={() => setPending(null)} />
      )}
    </div>
  )
}
