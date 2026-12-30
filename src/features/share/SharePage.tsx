import { tintSvg } from '../../lib/theme'
import { Dropdown } from '../../components/ui/Dropdown'
import { LOCALE, tr } from '../../lib/i18n'
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { FIELD } from '../../components/ui/fields'
import { Icon } from '../../components/ui/Icon'
import { Segmented } from '../../components/ui/Segmented'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { useProfile } from '../../hooks/useProfile'
import { useWorkouts } from '../../hooks/useWorkouts'
import { compareVolume } from '../../lib/comparison'
import { KIND_LABELS, recordsIn } from '../../lib/records'
import { drawCard, FONT, type CardData, type CardStyle, type Ratio } from '../../lib/shareCard'
import { completedSetCount, workoutVolume } from '../../lib/stats'
import { formatShortDuration, minutesOf } from '../../lib/time'
import { formatNumber, formatWeight, fromKg } from '../../lib/units'
import { MUSCLES, type Workout } from '../../types'

export function SharePage() {
  const { id } = useParams()
  const workout = useWorkouts().find((w) => w.id === id)
  if (!workout) {
    return (
      <>
        <PageHeader title={tr('Bagikan')} />
        <EmptyState
          title={tr('Latihan tidak ditemukan')}
          message={tr('Mungkin sudah dihapus.')}
          action={<Link to="/riwayat" className="inline-flex min-h-11 items-center font-bold text-accent-ink">{tr('Ke riwayat')}</Link>}
        />
      </>
    )
  }
  return <Share key={workout.id} workout={workout} />
}

function Share({ workout }: { workout: Workout }) {
  const history = useWorkouts()
  const exercises = useExercises()
  const profile = useProfile()
  const { unit, accent } = useSettings().settings
  const toast = useToast()
  const navigate = useNavigate()
  const canvas = useRef<HTMLCanvasElement>(null)
  const file = useRef<File | null>(null)
  const [ratio, setRatio] = useState<Ratio>('9:16')
  const [style, setStyle] = useState<CardStyle>('gelap')
  const [prMode, setPrMode] = useState(false)
  const [chosen, setChosen] = useState(0)
  const [photo, setPhoto] = useState<ImageBitmap | null>(null)
  const [avatar, setAvatar] = useState<HTMLImageElement | null>(null)

  const comparison = useMemo(() => compareVolume(workoutVolume(workout)), [workout])
  const [illustration, setIllustration] = useState<HTMLImageElement | null>(null)
  const records = useMemo(() => recordsIn(workout, history), [workout, history])
  const record = prMode ? records[chosen] ?? records[0] : undefined
  const nameOf = (exerciseId: string) => workout.exercises.find((e) => e.exerciseId === exerciseId)?.exerciseName ?? ''

  useEffect(() => {
    setAvatar(null)
    if (!profile.photo) return
    const image = new Image()
    image.onload = () => setAvatar(image)
    image.src = profile.photo
  }, [profile.photo])

  useEffect(() => {
    if (!comparison) return
    const image = new Image()
    image.onload = () => setIllustration(image)
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(tintSvg(comparison.item.illustration, accent))}`
  }, [comparison, accent])

  const data = useMemo<CardData>(() => {
    const muscles = new Map<string, number>()
    for (const e of workout.exercises) {
      const muscle = exercises.find((x) => x.id === e.exerciseId)?.muscle
      if (muscle) muscles.set(MUSCLES[muscle], (muscles.get(MUSCLES[muscle]) ?? 0) + e.sets.length)
    }
    const volume = formatNumber(fromKg(workoutVolume(workout), unit))
    return {
      title: workout.name,
      date: new Date(workout.startedAt).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }),
      subtitle: [...muscles].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name).join(', '),
      volume,
      unit,
      duration: formatShortDuration(minutesOf(workout.startedAt, workout.endedAt)),
      sets: completedSetCount(workout),
      records: records.length,
      exercises: workout.exercises.map((e) => ({
        name: e.exerciseName,
        sets: e.sets.length,
        record: records.some((r) => r.exerciseId === e.exerciseId),
      })),
      profileName: profile.name.trim(),
      comparison: comparison ? { label: comparison.label, image: illustration } : undefined,
      avatar,
      record: record && {
        exercise: workout.exercises.find((e) => e.exerciseId === record.exerciseId)?.exerciseName ?? '',
        kind: KIND_LABELS[record.kind],
        value: formatWeight(record.value, unit),
        gain: tr('+{0} dari sebelumnya', formatWeight(record.value - (record.previousValue ?? 0), unit)),
      },
    }
  }, [workout, exercises, unit, records, record, profile.name, avatar, comparison, illustration])

  useEffect(() => {
    let cancelled = false
    file.current = null
    const words = JSON.stringify([data.title, data.subtitle, data.exercises, data.profileName, data.record])
    // Huruf harus sudah dimuat sebelum digambar di canvas.
    Promise.all([600, 700, 800].map((weight) => document.fonts.load(`${weight} 40px ${FONT}`, words)))
      .catch(() => undefined)
      .then(() => {
        const element = canvas.current
        if (cancelled || !element) return
        drawCard(element, data, { ratio, style, photo, accent })
        // Berkas disiapkan lebih dulu: berbagi harus langsung dipanggil saat tombol ditekan.
        element.toBlob((blob) => {
          if (!cancelled && blob) file.current = new File([blob], `tenax-${workout.startedAt.slice(0, 10)}.png`, { type: 'image/png' })
        }, 'image/png')
      })
    return () => {
      cancelled = true
    }
  }, [data, ratio, style, photo, accent, workout.startedAt])

  const pickPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0]
    event.target.value = ''
    if (!picked) return
    try {
      setPhoto(await createImageBitmap(picked))
    } catch {
      toast(tr('Foto tidak bisa dibaca. Coba berkas JPG atau PNG.'))
    }
  }

  const save = (image: File) => {
    const url = URL.createObjectURL(image)
    const link = document.createElement('a')
    link.href = url
    link.download = image.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast(tr('Gambar PNG diunduh'))
  }

  const share = async () => {
    const image = file.current
    if (!image) return toast(tr('Gambar masih disiapkan, coba lagi sebentar.'))
    if (!navigator.canShare?.({ files: [image] })) return save(image)
    try {
      await navigator.share({ files: [image] })
    } catch (error) {
      if ((error as Error).name !== 'AbortError') save(image)
    }
  }

  const secondary = 'border border-line !rounded-2xl'

  return (
    <>
      <PageHeader title={tr('Bagikan')}>
        <Segmented label={tr('Rasio gambar')} value={ratio} options={[{ value: '9:16', label: '9:16' }, { value: '1:1', label: '1:1' }]} onChange={setRatio} />
      </PageHeader>

      <div className="mx-auto mt-1 max-w-md space-y-3">
        <button type="button" onClick={() => navigate(-1)} className="-ml-2 flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-bold text-muted">
          <Icon name="back" className="size-5" />{' '}{tr('Kembali')}
        </button>
        {/* Kotak-kotak di belakang canvas menandai bagian yang tembus pandang. */}
        <div
          className={`muncul mx-auto overflow-hidden rounded-3xl shadow-xl ${ratio === '9:16' ? 'max-w-[17rem]' : 'max-w-sm'}`}
          style={style === 'bening' ? { background: 'repeating-conic-gradient(#3f444d 0 25%, #565c66 0 50%) 0 0 / 24px 24px' } : undefined}
        >
          <canvas
            ref={canvas}
            className="block h-auto w-full"
            role="img"
            aria-label={
              data.record
                ? tr('Kartu rekor: {0}, {1}, {2}', data.record.exercise, data.record.value, data.record.gain)
                : tr('Kartu latihan: {0}, {1} {2}, {3} set, {4}', data.title, data.volume, unit, data.sets, data.duration)
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented
            label={tr('Gaya kartu')}
            value={style}
            options={[{ value: 'gelap', label: tr('Gelap') }, { value: 'terang', label: tr('Terang') }, { value: 'bening', label: tr('Bening') }]}
            onChange={setStyle}
          />
          <Button
            variant="secondary"
            className={`${secondary} ${prMode ? '!bg-accent !text-on-accent' : ''}`}
            aria-pressed={prMode}
            disabled={records.length === 0}
            onClick={() => setPrMode(!prMode)}
          >
            {tr('Mode PR')}
          </Button>
        </div>
        {records.length === 0 && <p className="text-xs text-muted">{tr('Mode PR aktif kalau sesi ini memecahkan rekor.')}</p>}
        {prMode && records.length > 1 && (
          <Dropdown
            label={tr('Pilih rekor')}
            className={FIELD}
            value={chosen}
            options={records.map((r, i) => ({ value: i, label: `${nameOf(r.exerciseId)}: ${KIND_LABELS[r.kind]}` }))}
            onChange={setChosen}
          />
        )}

        <div className="grid grid-cols-2 gap-2">
          <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-sm font-bold focus-within:ring-2 focus-within:ring-accent">
            <Icon name="addPhoto" className="size-5" />{' '}{tr('Foto Latar')}
            <input type="file" accept="image/*" aria-label={tr('Pilih foto latar')} className="sr-only" onChange={pickPhoto} />
          </label>
          <Button className="min-h-12 !rounded-2xl !px-2 text-sm whitespace-nowrap" onClick={share}>
            <Icon name="share" className="size-5" />{' '}{tr('Bagikan / PNG')}
          </Button>
        </div>
        {photo && <Button variant="secondary" className="w-full text-sm" onClick={() => setPhoto(null)}>{tr('Lepas foto latar')}</Button>}
        <p className="text-center text-xs text-muted">{tr('Foto diproses di perangkat ini, tidak diunggah.')}</p>
      </div>
    </>
  )
}
