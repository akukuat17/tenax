import { tr } from '../../lib/i18n'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { FIELD } from '../../components/ui/fields'
import { Icon } from '../../components/ui/Icon'
import { Stepper } from '../../components/ui/Stepper'
import { TEMPLATES } from '../../data/templates'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { useRoutines } from '../../hooks/useRoutines'
import { createId } from '../../lib/id'
import { LIMITS, move, newRoutineExercise, swapExercise } from '../../lib/routine'
import { routineRepository } from '../../storage/repositories/routineRepository'
import { CATEGORIES, type Category, type Routine, type RoutineExercise } from '../../types'
import { ExercisePicker } from '../exercises/ExercisePicker'

export function RoutineEditorPage() {
  const { id } = useParams()
  const routines = useRoutines()
  const routine = routines.find((item) => item.id === id)

  if (id && !routine) {
    return (
      <EmptyState
        title={tr('Rutinitas tidak ditemukan')}
        message={tr('Mungkin sudah dihapus.')}
        action={<Link to="/rutinitas" className="inline-flex min-h-11 items-center font-bold text-accent-ink">{tr('Kembali ke rutinitas')}</Link>}
      />
    )
  }
  return <Editor key={id ?? 'baru'} routine={routine} />
}

function Editor({ routine }: { routine?: Routine }) {
  const exercises = useExercises()
  const navigate = useNavigate()
  const toast = useToast()
  const { settings } = useSettings()
  // Dibuka dari rekomendasi: isian awal diambil dari templat, disimpan sebagai rutinitas baru.
  const state = useLocation().state as { dari?: string; latihan?: RoutineExercise[] } | null
  const from = state?.dari
  const [source] = useState(() => {
    if (routine) return routine
    const template = TEMPLATES.find((t) => t.id === from)
    return template && { ...template, exercises: (state?.latihan ?? template.exercises).map((item) => ({ ...item, id: createId() })) }
  })
  const [name, setName] = useState(source?.name ?? '')
  const [category, setCategory] = useState<Category | ''>(source?.category ?? '')
  const [description, setDescription] = useState(source?.description ?? '')
  const [items, setItems] = useState<RoutineExercise[]>(source?.exercises ?? [])
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState('')
  const [swapping, setSwapping] = useState<string | null>(null)
  const snapshot = JSON.stringify([name, category, description, items])
  const [initial] = useState(snapshot)
  const saved = useRef(false)
  const dirty = snapshot !== initial
  const blocker = useBlocker(() => dirty && !saved.current)
  const byId = new Map(exercises.map((item) => [item.id, item]))

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const patch = (itemId: string, change: Partial<RoutineExercise>) =>
    setItems((current) => current.map((item) => (item.id === itemId ? { ...item, ...change } : item)))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const clean = name.trim()
    if (!clean) return setError(tr('Nama rutinitas wajib diisi.'))
    if (items.length === 0) return setError(tr('Tambahkan minimal satu latihan.'))
    const now = new Date().toISOString()
    try {
      routineRepository.save({
        id: routine?.id ?? createId(),
        name: clean,
        category: category || undefined,
        description: description.trim() || undefined,
        exercises: items,
        createdAt: routine?.createdAt ?? now,
        updatedAt: now,
      })
    } catch (failure) {
      return setError((failure as Error).message)
    }
    saved.current = true
    toast(tr('Rutinitas disimpan'))
    navigate('/rutinitas')
  }

  const target = items.find((item) => item.id === swapping)
  const old = target && byId.get(target.exerciseId)

  const iconButton = 'flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-raised disabled:opacity-40'

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title={routine ? tr('Ubah Rutinitas') : tr('Rutinitas Baru')}>
        <Link to="/rutinitas" aria-label={tr('Kembali ke rutinitas')} className="flex size-11 items-center justify-center rounded-full border border-line bg-surface">
          <Icon name="close" className="size-5" />
        </Link>
      </PageHeader>

      <Card className="mt-1 space-y-3">
        <label className="block text-sm font-bold">
          {tr('Nama rutinitas')}
          <input className={`${FIELD} mt-1 font-normal`} value={name} maxLength={50} placeholder={tr('Contoh: Dorong (Dada, Bahu)')} onChange={(e) => setName(e.target.value)} />
        </label>
        <div>
          <span className="text-sm font-bold">{tr('Kategori (opsional)')}</span>
          <div role="group" aria-label={tr('Kategori')} className="mt-1 flex flex-wrap gap-2">
            {(Object.keys(CATEGORIES) as Category[]).map((key) => (
              <Chip key={key} active={category === key} onClick={() => setCategory(category === key ? '' : key)}>
                {CATEGORIES[key]}
              </Chip>
            ))}
          </div>
        </div>
        <label className="block text-sm font-bold">
          {tr('Deskripsi (opsional)')}
          <textarea className={`${FIELD} mt-1 py-2 font-normal`} rows={2} maxLength={120} value={description} placeholder={tr('Fokus kekuatan paha depan & betis')} onChange={(e) => setDescription(e.target.value)} />
        </label>
      </Card>

      <ol className="mt-4 space-y-3">
        {items.map((item, index) => {
          const exercise = byId.get(item.exerciseId)
          const label = exercise?.name ?? tr('Latihan terhapus')
          const timed = exercise?.measure === 'detik'
          return (
            <li key={item.id} className="rounded-3xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="min-w-full flex-1 font-bold sm:min-w-0">{index + 1}. {label}</h2>
                <button type="button" className={iconButton} aria-label={tr('Ganti {0}', label)} onClick={() => setSwapping(item.id)}><Icon name="swap" /></button>
                <button type="button" className={iconButton} disabled={index === 0} aria-label={tr('Naikkan {0}', label)} onClick={() => setItems(move(items, index, index - 1))}><Icon name="up" /></button>
                <button type="button" className={iconButton} disabled={index === items.length - 1} aria-label={tr('Turunkan {0}', label)} onClick={() => setItems(move(items, index, index + 1))}><Icon name="down" /></button>
                <button type="button" className={`${iconButton} text-danger`} aria-label={tr('Keluarkan {0}', label)} onClick={() => setItems(items.filter((x) => x.id !== item.id))}><Icon name="trash" /></button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Stepper label={tr('Set')} value={item.targetSets} {...LIMITS.sets} onChange={(targetSets) => patch(item.id, { targetSets })} />
                <Stepper
                  label={timed ? tr('Detik') : tr('Repetisi min.')}
                  value={item.targetReps}
                  {...(timed ? LIMITS.seconds : LIMITS.reps)}
                  onChange={(targetReps) =>
                    patch(item.id, { targetReps, targetRepsMax: item.targetRepsMax && item.targetRepsMax > targetReps ? item.targetRepsMax : undefined })
                  }
                />
                <Stepper
                  label={timed ? tr('Detik maks.') : tr('Repetisi maks.')}
                  value={item.targetRepsMax ?? item.targetReps}
                  {...(timed ? LIMITS.seconds : LIMITS.reps)}
                  min={item.targetReps}
                  onChange={(max) => patch(item.id, { targetRepsMax: max > item.targetReps ? max : undefined })}
                />
                <Stepper label={tr('Istirahat (detik)')} value={item.restSeconds} {...LIMITS.rest} onChange={(restSeconds) => patch(item.id, { restSeconds })} />
              </div>
            </li>
          )
        })}
      </ol>

      {items.length === 0 && (
        <div className="mt-4">
          <EmptyState title={tr('Masih kosong')} message={tr('Tambahkan latihan untuk rutinitas ini.')} />
        </div>
      )}

      <Button variant="secondary" className="mt-4 w-full" onClick={() => setPicking(true)}>
        <Icon name="plus" />{' '}{tr('Tambah latihan')}
      </Button>
      {error && <p role="alert" className="mt-3 font-semibold text-danger">{error}</p>}
      <Button type="submit" className="mt-3 w-full">{tr('Simpan rutinitas')}</Button>

      {picking && (
        <ExercisePicker
          exercises={exercises}
          onClose={() => setPicking(false)}
          onAdd={(selected) => {
            setItems((current) => [
              ...current,
              ...selected.map((e) => newRoutineExercise(e.id, settings.defaultRestSeconds, e.measure === 'detik')),
            ])
            setError('')
            setPicking(false)
          }}
        />
      )}
      {target && (
        <ExercisePicker
          exercises={exercises}
          replace={old ?? undefined}
          onClose={() => setSwapping(null)}
          onAdd={([next]) => {
            patch(target.id, swapExercise(target, next.id, old?.measure === 'detik', next.measure === 'detik'))
            setSwapping(null)
          }}
        />
      )}
      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title={tr('Buang perubahan?')}
          message={tr('Perubahan pada rutinitas ini belum disimpan.')}
          confirmLabel={tr('Buang')}
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        />
      )}
    </form>
  )
}
