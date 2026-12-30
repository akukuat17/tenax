import { Dropdown } from '../../components/ui/Dropdown'
import { LOCALE, tr } from '../../lib/i18n'
import { lazy, Suspense } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Segmented } from '../../components/ui/Segmented'
import { useSettings } from '../../context/SettingsContext'
import { progressPoints, RANGES, rangeStart, trackedExercises, type Point, type Range } from '../../lib/progress'
import { formatNumber, fromKg } from '../../lib/units'
import type { Workout } from '../../types'

const TrendChart = lazy(() => import('./TrendChart'))

const METRICS = {
  '1rm': { tab: '1RM', title: tr('Est. 1RM') },
  beban: { tab: tr('Maks'), title: tr('Beban terberat') },
  volume: { tab: tr('Vol'), title: tr('Volume sesi') },
} as const
type Metric = keyof typeof METRICS

/** Kartu grafik satu gerakan dan tiga angka terbaiknya pada rentang terpilih. */
export function TrendCard({ history, range, setParam }: { history: Workout[]; range: Range; setParam: (key: string, value: string) => void }) {
  const [params] = useSearchParams()
  const { unit } = useSettings().settings
  const tracked = trackedExercises(history)
  const selected = tracked.find((e) => e.id === params.get('latihan')) ?? tracked[0]
  const asked = params.get('metrik')
  const metric: Metric = asked === 'beban' || asked === 'volume' ? asked : '1rm'

  if (!selected) {
    return <Card><p className="text-sm text-muted">{tr('Belum ada latihan berbeban untuk digambar.')}</p></Card>
  }

  const from = rangeStart(range)
  const points = progressPoints(history, selected.id).filter((p) => p.time >= from)
  const convert = (kg: number) => Math.round(fromKg(kg, unit) * 10) / 10
  const series = (key: keyof Omit<Point, 'time' | 'workoutId'>) =>
    points.filter((p) => p[key] > 0).map((p) => ({ time: p.time, value: convert(p[key]) }))

  const data = series(metric)
  const latest = data[data.length - 1]
  const tiles = (
    [
      ['beban', tr('Maks Beban')],
      ['1rm', tr('Est. 1RM')],
      ['volumeSet', tr('Vol Set')],
    ] as const
  ).map(([key, label]) => {
    const values = series(key).map((d) => d.value)
    const best = values.length ? Math.max(...values) : null
    return { key, label, best, gain: best === null ? 0 : best - values[0] }
  })

  return (
    <div className="min-w-0 space-y-3">
      <Card className="!p-4">
        <Dropdown
          label={tr('Pilih latihan')}
          value={selected.id}
          options={tracked.map((e) => ({ value: e.id, label: e.name }))}
          onChange={(v) => setParam('latihan', v)}
          className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-sm font-bold"
        />
        <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold text-muted">{METRICS[metric].title}</h2>
            <p className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold tracking-tight">{latest ? formatNumber(latest.value) : '—'}</span>
              <span className="text-sm font-bold text-muted">{unit}</span>
              {latest && <Delta value={latest.value - data[0].value} unit={unit} />}
            </p>
          </div>
          <Segmented
            label={tr('Ukuran grafik')}
            value={metric}
            options={(Object.keys(METRICS) as Metric[]).map((key) => ({ value: key, label: METRICS[key].tab }))}
            onChange={(value) => setParam('metrik', value)}
          />
        </div>
        {!latest ? (
          <p className="flex h-44 items-center justify-center text-center text-sm text-muted">
            {tr('Tidak ada data dalam')}{' '}{RANGES[range]}{' '}{tr('terakhir.')}
          </p>
        ) : (
          <>
            <div className="mt-2 h-48">
              <Suspense fallback={<p className="pt-16 text-center text-sm text-muted">{tr('Memuat grafik…')}</p>}>
                <TrendChart data={data} unit={unit} title={METRICS[metric].title} />
              </Suspense>
            </div>
            <details>
              <summary className="flex min-h-11 items-center text-xs font-bold text-muted">{tr('Lihat sebagai tabel')}</summary>
              <table className="w-full text-sm tabular-nums">
                <thead className="text-left text-muted"><tr><th className="py-1">{tr('Tanggal')}</th><th className="text-right">{unit}</th></tr></thead>
                <tbody>
                  {[...data].reverse().map((row, i) => (
                    <tr key={`${row.time}-${i}`} className="border-t border-line">
                      <td className="py-1">{new Date(row.time).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                      <td className="text-right">{formatNumber(row.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
        {metric === '1rm' && <p className="text-[0.6875rem] text-muted">{tr('Rumus Epley dari set 1–12 repetisi, tanpa pemanasan.')}</p>}
      </Card>

      <dl className="grid grid-cols-3 gap-2">
        {tiles.map((tile) => (
          <div key={tile.key} className="min-w-0 rounded-2xl border border-line bg-surface p-3">
            <dt className="text-xs text-muted">{tile.label}</dt>
            <dd>
              <span className="block text-sm font-extrabold break-words">{tile.best === null ? '—' : `${formatNumber(tile.best)} ${unit}`}</span>
              {tile.gain > 0.05 ? <Delta value={tile.gain} unit={unit} /> : <span className="text-[0.6875rem] text-muted">{tr('Terbaik')}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Delta({ value, unit }: { value: number; unit: string }) {
  if (Math.abs(value) < 0.05) return null
  return (
    <span className={`ml-1 text-[0.6875rem] font-extrabold whitespace-nowrap ${value > 0 ? 'text-accent-ink' : 'text-muted'}`}>
      <span aria-hidden="true">{value > 0 ? '↑' : '↓'}</span>
      <span className="sr-only">{value > 0 ? 'naik' : 'turun'}</span> {formatNumber(Math.abs(value))} {unit}
    </span>
  )
}
