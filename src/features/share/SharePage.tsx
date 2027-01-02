import { isNative, saveToGallery, shareFile } from '../../lib/native'
import { PhotoAdjust } from '../../components/ui/PhotoAdjust'
import { CENTERED } from '../../lib/photoFit'
import { ResultEditor } from './ResultEditor'
import { tintSvg } from '../../lib/theme'
import { LOCALE, tr } from '../../lib/i18n'
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon } from '../../components/ui/Icon'
import { Segmented } from '../../components/ui/Segmented'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { useProfile } from '../../hooks/useProfile'
import { useWorkouts } from '../../hooks/useWorkouts'
import { compareVolume } from '../../lib/comparison'
import { KIND_LABELS, recordsIn } from '../../lib/records'
import { drawCard, FONT, PLACE_CENTER, TEMPLATES_CARD, type CardData, type CardKind, type CardStyle, type Ratio } from '../../lib/shareCard'
import { GROUPS, groupSets, setsByMuscle } from '../../lib/muscles'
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
  const { unit, accent, figure } = useSettings().settings
  const toast = useToast()
  const navigate = useNavigate()
  const canvas = useRef<HTMLCanvasElement>(null)
  const file = useRef<File | null>(null)
  const [ratio, setRatio] = useState<Ratio>('9:16')
  const [style, setStyle] = useState<CardStyle>('gelap')
  const [slide, setSlide] = useState(0)
  const swipe = useRef<number | null>(null)
  const [photo, setPhoto] = useState<ImageBitmap | null>(null)
  const [source, setSource] = useState<Blob | null>(null)
  const [place, setPlace] = useState(PLACE_CENTER)
  const [editing, setEditing] = useState(false)
  const [fit, setFit] = useState(CENTERED)
  const [adjusting, setAdjusting] = useState(false)
  const [avatar, setAvatar] = useState<HTMLImageElement | null>(null)

  const comparison = useMemo(() => compareVolume(workoutVolume(workout)), [workout])
  const [illustration, setIllustration] = useState<HTMLImageElement | null>(null)
  const records = useMemo(() => recordsIn(workout, history), [workout, history])
  const slides = useMemo<CardKind[]>(() => {
    const [first, ...rest] = TEMPLATES_CARD
    return [first, ...records.map((_, i) => i), ...rest]
  }, [records])
  const kind = slides[Math.min(slide, slides.length - 1)]
  const go = (step: number) => setSlide((current) => (current + step + slides.length) % slides.length)

  useEffect(() => {
    setAvatar(null)
    if (!profile.photo) return
    const image = new Image()
    image.onload = () => setAvatar(image)
    image.src = profile.photo
  }, [profile.photo])

  const sets = useMemo(() => setsByMuscle([workout], exercises), [workout, exercises])
  const [body, setBody] = useState<CardData['body']>(null)
  useEffect(() => {
    let alive = true
    setBody(null)
    // Dimuat terpisah supaya pustaka 3D tidak ikut di halaman lain.
    import('../../lib/body3d')
      .then((m) => m.bodyImages(figure, sets, accent))
      .then((images) => alive && setBody(images))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [figure, sets, accent])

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
      personalBests: records.map((record) => ({
        exercise: workout.exercises.find((e) => e.exerciseId === record.exerciseId)?.exerciseName ?? '',
        kind: KIND_LABELS[record.kind],
        value: formatWeight(record.value, unit),
        gain: tr('+{0} dari sebelumnya', formatWeight(record.value - (record.previousValue ?? 0), unit)),
      })),
      muscles: sets,
      body,
      groups: groupSets(sets).map((value, i) => ({ label: GROUPS[i].label, value })),
    }
  }, [workout, exercises, unit, records, profile.name, avatar, comparison, illustration, sets, body])

  useEffect(() => {
    let cancelled = false
    file.current = null
    const words = JSON.stringify([data.title, data.subtitle, data.exercises, data.profileName, data.personalBests])
    // Huruf harus sudah dimuat sebelum digambar di canvas.
    Promise.all([600, 700, 800].map((weight) => document.fonts.load(`${weight} 40px ${FONT}`, words)))
      .catch(() => undefined)
      .then(() => {
        const element = canvas.current
        if (cancelled || !element) return
        drawCard(element, data, { ratio, style, photo, photoFit: fit, place, accent, kind })
        // Berkas disiapkan lebih dulu: berbagi harus langsung dipanggil saat tombol ditekan.
        element.toBlob((blob) => {
          if (!cancelled && blob) file.current = new File([blob], `tenax-${workout.startedAt.slice(0, 10)}.png`, { type: 'image/png' })
        }, 'image/png')
      })
    return () => {
      cancelled = true
    }
  }, [data, ratio, style, photo, fit, place, accent, kind, workout.startedAt])

  const options = useMemo(() => ({ ratio, style, photo, photoFit: fit, place, accent, kind }), [ratio, style, photo, fit, place, accent, kind])

  const pickPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0]
    event.target.value = ''
    if (!picked) return
    try {
      setPhoto(await createImageBitmap(picked))
      setSource(picked)
      setFit(CENTERED)
      setAdjusting(true)
    } catch {
      toast(tr('Foto tidak bisa dibaca. Coba berkas JPG atau PNG.'))
    }
  }

  const send = (image: File) => shareFile(image.name, image).catch(() => toast(tr('Berkas tidak bisa dibagikan. Coba lagi.')))

  const save = async (image: File) => {
    if (isNative) {
      try {
        if (await saveToGallery(image.name.replace('.png', `-${Date.now()}.png`), image)) return toast(tr('Disimpan ke Galeri, folder Tenax'))
        return void send(image)
      } catch {
        return toast(tr('Gambar tidak bisa disimpan. Coba lagi.'))
      }
    }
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
    if (isNative) return void send(image)
    if (!navigator.canShare?.({ files: [image] })) return save(image)
    try {
      await navigator.share({ files: [image] })
    } catch (error) {
      if ((error as Error).name !== 'AbortError') save(image)
    }
  }

  const copyText = async () => {
    const lines = [
      `${data.title} - ${data.date}`,
      `${data.duration} • ${data.volume} ${data.unit} • ${tr('{0} Rekor', data.records)}`,
      ...data.exercises.map((e) => `${e.sets}× ${e.name}`),
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      toast(tr('Teks disalin'))
    } catch {
      toast(tr('Teks tidak bisa disalin di perangkat ini.'))
    }
  }
  const download = () => (file.current ? save(file.current) : toast(tr('Gambar masih disiapkan, coba lagi sebentar.')))

  const best = typeof kind === 'number' ? data.personalBests[kind] : undefined
  const action = 'flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-surface px-1 text-center text-xs font-bold'
  const arrow = 'flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface'

  return (
    <>
      <PageHeader title={tr('Bagikan')}>
        <Segmented label={tr('Rasio gambar')} value={ratio} options={[{ value: '9:16', label: '9:16' }, { value: '1:1', label: '1:1' }]} onChange={setRatio} />
      </PageHeader>

      <div className="mx-auto mt-1 max-w-md space-y-3">
        <button type="button" onClick={() => navigate(-1)} className="-ml-2 flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-bold text-muted">
          <Icon name="back" className="size-5" />{' '}{tr('Kembali')}
        </button>
        {/* Kotak-kotak di belakang canvas menandai bagian yang tembus pandang. Geser untuk ganti gaya. */}
        <div
          className={`muncul mx-auto touch-pan-y overflow-hidden rounded-3xl shadow-xl ${ratio === '9:16' ? 'max-w-[17rem]' : 'max-w-sm'}`}
          style={style === 'bening' ? { background: 'repeating-conic-gradient(#3f444d 0 25%, #565c66 0 50%) 0 0 / 24px 24px' } : undefined}
          onPointerDown={(e) => (swipe.current = e.clientX)}
          onPointerUp={(e) => {
            const moved = swipe.current === null ? 0 : e.clientX - swipe.current
            swipe.current = null
            if (Math.abs(moved) > 40) go(moved < 0 ? 1 : -1)
            else if (e.type === 'pointerup' && Math.abs(moved) < 8) setEditing(true)
          }}
        >
          <canvas
            ref={canvas}
            className="block h-auto w-full"
            role="img"
            aria-label={
              best
                ? tr('Kartu rekor: {0}, {1}, {2}', best.exercise, best.value, best.gain)
                : tr('Kartu latihan: {0}, {1} {2}, {3} set, {4}', data.title, data.volume, unit, data.sets, data.duration)
            }
          />
        </div>

        <Button variant="secondary" className="w-full text-sm" onClick={() => setEditing(true)}>
          <Icon name="edit" className="size-5" />{' '}{tr('Atur posisi & ukuran hasil')}
        </Button>
        {editing && (
          <ResultEditor
            data={data}
            options={options}
            onClose={() => setEditing(false)}
            onDone={(next) => {
              setPlace(next)
              setEditing(false)
            }}
          />
        )}

        <div className="flex items-center justify-between gap-2">
          <button type="button" className={arrow} aria-label={tr('Kartu sebelumnya')} onClick={() => go(-1)}><Icon name="chevron" className="size-5 rotate-180" /></button>
          <div className="flex flex-wrap justify-center gap-1.5" aria-hidden="true">
            {slides.map((item, i) => (
              <span key={item} className={`size-2 rounded-full ${i === slide ? 'bg-accent' : 'bg-line'}`} />
            ))}
          </div>
          <button type="button" className={arrow} aria-label={tr('Kartu berikutnya')} onClick={() => go(1)}><Icon name="chevron" className="size-5" /></button>
        </div>
        <p className="sr-only" aria-live="polite">{tr('Kartu {0} dari {1}', slide + 1, slides.length)}</p>

        <div className="flex justify-center">
          <Segmented
            label={tr('Gaya kartu')}
            value={style}
            options={[{ value: 'gelap', label: tr('Gelap') }, { value: 'terang', label: tr('Terang') }, { value: 'bening', label: tr('Bening') }]}
            onChange={setStyle}
          />
        </div>

        {style === 'bening' && !photo && (
          <p className="rounded-2xl bg-raised p-3 text-xs text-muted">{tr('WhatsApp dan sebagian aplikasi mengisi bagian tembus pandang dengan warna putih. Pakai Unduh supaya tetap tembus pandang, atau pasang Foto Latar dulu.')}</p>
        )}

        <div className="grid grid-cols-4 gap-2">
          <button type="button" className={`${action} !border-accent !bg-accent text-on-accent`} onClick={share}><Icon name="share" className="size-5" />{tr('Bagikan')}</button>
          <button type="button" className={action} onClick={download}><Icon name="download" className="size-5" />{tr('Unduh')}</button>
          <button type="button" className={action} onClick={copyText}><Icon name="copy" className="size-5" />{tr('Salin Teks')}</button>
          <label className={`${action} cursor-pointer focus-within:ring-2 focus-within:ring-accent`}>
            <Icon name="addPhoto" className="size-5" />{tr('Foto Latar')}
            <input type="file" accept="image/*" aria-label={tr('Pilih foto latar')} className="sr-only" onChange={pickPhoto} />
          </label>
        </div>
        {photo && (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" className="text-sm" onClick={() => setAdjusting(true)}>{tr('Atur foto latar')}</Button>
            <Button variant="secondary" className="text-sm" onClick={() => setPhoto(null)}>{tr('Lepas foto latar')}</Button>
          </div>
        )}
        {photo && source && adjusting && (
          <PhotoAdjust
            file={source}
            aspect={ratio === '9:16' ? 9 / 16 : 1}
            initial={fit}
            allowSmaller
            onClose={() => setAdjusting(false)}
            onDone={(next, file) => {
              setAdjusting(false)
              if (file === source) return setFit(next)
              void createImageBitmap(file).then((turned) => {
                setPhoto(turned)
                setSource(file)
                setFit(next)
              })
            }}
          />
        )}
        <p className="text-center text-xs text-muted">{tr('Foto diproses di perangkat ini, tidak diunggah.')}</p>
      </div>
    </>
  )
}
