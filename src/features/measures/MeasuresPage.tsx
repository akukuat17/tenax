import { lazy, Suspense, useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Dropdown } from '../../components/ui/Dropdown'
import { FIELD } from '../../components/ui/fields'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { dayKey } from '../../lib/dates'
import { LOCALE, tr } from '../../lib/i18n'
import { FIELDS, isWeight, MAX_VALUE, series, type Field, type Measurement } from '../../lib/measurements'
import { progressPhoto } from '../../lib/photo'
import type { PhotoFit } from '../../lib/photoFit'
import { PhotoAdjust } from '../../components/ui/PhotoAdjust'
import { formatNumber, fromKg, toKg } from '../../lib/units'
import { measurementRepository } from '../../storage/repositories/measurementRepository'
import { PERIODS, periodOf, SubPage } from '../stats/common'

const TrendChart = lazy(() => import('../progress/TrendChart'))
const KEYS_ = Object.keys(FIELDS) as Field[]
const dateText = (id: string) => new Date(`${id}T00:00`).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })

export function MeasuresPage() {
  const items = useSyncExternalStore(measurementRepository.subscribe, measurementRepository.getAll)
  const { unit } = useSettings().settings
  const [open, setOpen] = useState<Field | null>(null)
  const [days, setDays] = useState(90)
  const [editing, setEditing] = useState<string | null>(null)

  const unitOf = (f: Field) => (isWeight(f) ? unit : f === 'lemak' ? '%' : 'cm')
  const show = (f: Field, value: number) => (isWeight(f) ? fromKg(value, unit) : value)
  const sorted = [...items].sort((a, b) => b.id.localeCompare(a.id))
  const photos = sorted.filter((m) => m.photo)
  const latest = KEYS_.flatMap((f) => {
    const points = series(items, f)
    if (!points.length) return []
    const last = points[points.length - 1]
    const before = points[points.length - 2]
    return [{ field: f, points, value: show(f, last.value), change: before ? show(f, last.value) - show(f, before.value) : null }]
  })
  const chartOf = (points: ReturnType<typeof series>, f: Field) =>
    points.filter((p) => p.time >= periodOf(days).from).map((p) => ({ time: p.time, value: show(f, p.value) }))

  return (
    <SubPage
      title={tr('Ukuran')}
      action={
        <button type="button" aria-label={tr('Catat ukuran')} onClick={() => setEditing(dayKey(new Date()))} className="flex size-11 items-center justify-center rounded-full bg-accent text-on-accent">
          <Icon name="plus" />
        </button>
      }
    >
      {latest.length > 0 && (
        <section>
          <h2 className="text-xs font-extrabold tracking-wider text-muted uppercase">{tr('Terkini')}</h2>
          <ul className="mt-1">
            {latest.map((row) => {
              const data = open === row.field ? chartOf(row.points, row.field) : []
              return (
                <li key={row.field} className="border-b border-line">
                  <button type="button" aria-expanded={open === row.field} onClick={() => setOpen(open === row.field ? null : row.field)} className="flex min-h-13 w-full items-center justify-between gap-3 py-2 text-left">
                    <span className="text-sm font-bold">{FIELDS[row.field]}</span>
                    <span className="text-right tabular-nums">
                      <span className="text-sm font-extrabold">{formatNumber(row.value)} {unitOf(row.field)}</span>
                      {row.change !== null && row.change !== 0 && (
                        <span className="ml-2 text-xs font-bold text-muted">{row.change > 0 ? '↑' : '↓'} {formatNumber(Math.abs(row.change))}</span>
                      )}
                    </span>
                  </button>
                  {open === row.field && (
                    <div className="pb-3">
                      <Dropdown label={tr('Rentang waktu')} className={FIELD} value={days} options={PERIODS} onChange={setDays} />
                      <div className="mt-2 h-48">
                        {data.length ? (
                          <Suspense fallback={null}><TrendChart data={data} unit={unitOf(row.field)} title={FIELDS[row.field]} /></Suspense>
                        ) : (
                          <p className="flex h-full items-center justify-center text-sm text-muted">{tr('Belum ada data di periode ini.')}</p>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-xs text-muted">{tr('Ketuk baris untuk melihat grafiknya.')}</p>
        </section>
      )}

      {photos.length > 0 && (
        <section>
          <h2 className="text-xs font-extrabold tracking-wider text-muted uppercase">{tr('Foto progres')}</h2>
          <ul className="mt-2 grid grid-cols-3 gap-2">
            {photos.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => setEditing(m.id)} className="w-full">
                  <img src={m.photo} alt={tr('Foto progres {0}', dateText(m.id))} className="aspect-square w-full rounded-2xl object-cover" />
                  <span className="text-xs text-muted">{dateText(m.id)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-xs font-extrabold tracking-wider text-muted uppercase">{tr('Riwayat ukuran')}</h2>
        {sorted.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{tr('Ketuk tombol + untuk mencatat ukuran pertamamu.')}</p>
        ) : (
          <ul className="mt-1">
            {sorted.map((m) => (
              <li key={m.id} className="border-b border-line">
                <button type="button" onClick={() => setEditing(m.id)} className="w-full py-3 text-left">
                  <span className="block text-sm font-extrabold">{dateText(m.id)}</span>
                  <span className="mt-1 grid grid-cols-2 gap-x-4 text-xs text-muted">
                    {KEYS_.filter((f) => m.values[f] !== undefined).map((f) => (
                      <span key={f} className="flex justify-between gap-2">
                        <span className="truncate">{FIELDS[f]}</span>
                        <span className="shrink-0 font-bold tabular-nums">{formatNumber(show(f, m.values[f]!))} {unitOf(f)}</span>
                      </span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editing && <LogModal date={editing} items={items} unitOf={unitOf} show={show} onClose={() => setEditing(null)} />}
    </SubPage>
  )
}

interface LogProps {
  date: string
  items: Measurement[]
  unitOf: (f: Field) => string
  show: (f: Field, value: number) => number
  onClose: () => void
}

function LogModal({ date: initial, items, unitOf, show, onClose }: LogProps) {
  const { unit } = useSettings().settings
  const toast = useToast()
  const textsOf = (m?: Measurement) =>
    Object.fromEntries(KEYS_.map((f) => [f, m?.values[f] === undefined ? '' : String(Math.round(show(f, m.values[f]!) * 100) / 100)])) as Record<Field, string>
  const find = (id: string) => items.find((m) => m.id === id)
  const [date, setDate] = useState(initial)
  const [texts, setTexts] = useState(() => textsOf(find(initial)))
  const [photo, setPhoto] = useState(() => find(initial)?.photo)
  const [removing, setRemoving] = useState(false)

  const changeDate = (next: string) => {
    setDate(next)
    const found = find(next)
    if (found) {
      setTexts(textsOf(found))
      setPhoto(found.photo)
    }
  }

  const [picked, setPicked] = useState<{ file: File; aspect: number } | null>(null)
  const failed = () => toast(tr('Foto tidak bisa dibaca. Coba berkas JPG atau PNG.'))

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const image = await createImageBitmap(file)
      setPicked({ file, aspect: image.width / image.height })
      image.close()
    } catch {
      failed()
    }
  }

  const usePhoto = async (fit: PhotoFit, file: Blob) => {
    if (!picked) return
    // Bila diputar, bingkainya ikut berputar.
    try {
      const image = await createImageBitmap(file)
      const aspect = image.width / image.height
      image.close()
      setPhoto(await progressPhoto(file, aspect, fit))
    } catch {
      failed()
    }
    setPicked(null)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const values: Measurement['values'] = {}
    for (const f of KEYS_) {
      const text = texts[f].trim()
      if (!text) continue
      const number = Number(text.replace(',', '.'))
      const stored = isWeight(f) ? Math.round(toKg(number, unit) * 100) / 100 : number
      if (!(stored > 0 && stored <= MAX_VALUE)) return toast(tr('Angka {0} tidak valid.', FIELDS[f]))
      values[f] = stored
    }
    if (!date || (!Object.keys(values).length && !photo)) return toast(tr('Isi minimal satu ukuran atau foto.'))
    try {
      measurementRepository.save({ id: date, values, photo })
      onClose()
    } catch (error) {
      toast((error as Error).message)
    }
  }

  return (
    <Modal title={tr('Catat ukuran')} onClose={onClose}>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <label className="block text-xs font-bold text-muted">
          {tr('Tanggal')}
          <input type="date" required max={dayKey(new Date())} value={date} onChange={(e) => changeDate(e.target.value)} className={`${FIELD} mt-1`} />
        </label>
        <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-sm font-bold focus-within:ring-2 focus-within:ring-accent">
          <Icon name="addPhoto" className="size-5" /> {photo ? tr('Ganti foto') : tr('Tambah foto progres')}
          <input type="file" accept="image/*" className="sr-only" onChange={pick} />
        </label>
        {picked && <PhotoAdjust file={picked.file} aspect={picked.aspect} followPhoto onClose={() => setPicked(null)} onDone={usePhoto} />}
        {photo && (
          <div>
            <img src={photo} alt={tr('Foto progres {0}', dateText(date))} className="max-h-60 w-full rounded-2xl object-contain" />
            <button type="button" onClick={() => setPhoto(undefined)} className="min-h-11 text-xs font-bold text-accent-ink">{tr('Hapus foto')}</button>
          </div>
        )}
        {KEYS_.map((f) => (
          <label key={f} className="flex items-center justify-between gap-3 text-sm font-bold">
            <span>{FIELDS[f]} ({unitOf(f)})</span>
            <input inputMode="decimal" value={texts[f]} maxLength={7} placeholder="–" onChange={(e) => setTexts({ ...texts, [f]: e.target.value })} className={`${FIELD} !w-28 text-right`} />
          </label>
        ))}
        <Button type="submit" className="w-full">{tr('Simpan')}</Button>
        {find(date) && <Button type="button" variant="secondary" className="w-full" onClick={() => setRemoving(true)}>{tr('Hapus catatan ini')}</Button>}
      </form>
      {removing && (
        <ConfirmDialog
          title={tr('Hapus catatan ini?')}
          message={tr('Ukuran dan foto di tanggal ini akan hilang.')}
          confirmLabel={tr('Hapus')}
          onCancel={() => setRemoving(false)}
          onConfirm={() => {
            measurementRepository.remove(date)
            onClose()
          }}
        />
      )}
    </Modal>
  )
}
