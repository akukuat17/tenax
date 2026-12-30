import { tr } from '../../lib/i18n'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Illustration } from '../../components/ui/Illustration'
import { useSettings } from '../../context/SettingsContext'
import { COMPARISONS } from '../../data/comparisons'
import { useWorkouts } from '../../hooks/useWorkouts'
import { lifetimeVolume } from '../../lib/comparison'
import { formatWeight } from '../../lib/units'

export function CollectionPage() {
  const history = useWorkouts()
  const { unit } = useSettings().settings
  const total = lifetimeVolume(history)
  const count = COMPARISONS.filter((i) => total + 1e-6 >= i.weightKg).length
  const next = COMPARISONS[count]
  const percent = next ? Math.floor((total / next.weightKg) * 100) : 100

  return (
    <>
      <PageHeader title={tr('Koleksi Benda')} />
      <p className="text-sm text-muted">{COMPARISONS.length}{' '}{tr('tingkat perbandingan total volume angkatan.')}</p>

      <Card dark className="mt-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[0.6875rem] font-bold tracking-widest text-muted uppercase">{tr('Total volume seumur hidup')}</p>
            <p className="text-3xl font-extrabold text-accent">{formatWeight(total, unit)}</p>
          </div>
          <p className="text-lg font-extrabold whitespace-nowrap">
            {count}/{COMPARISONS.length}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label={tr('Menuju benda berikutnya')}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 flex justify-between gap-3 text-xs text-muted">
          <span>{next ? tr('Target berikutnya: {0}', next.name) : tr('Semua benda sudah terkumpul')}</span>
          <span>{percent}%</span>
        </p>
      </Card>

      <ul className="mt-4 grid grid-cols-3 gap-2 md:grid-cols-4 lg:grid-cols-6">
        {COMPARISONS.map((item, i) => {
          const done = i < count
          return (
            <li key={item.id} className={`flex min-w-0 flex-col items-center rounded-2xl border border-line p-2 text-center ${done ? 'bg-surface' : 'bg-raised/40'}`}>
              <span className={`flex size-16 items-center justify-center rounded-full ${done ? 'muncul bg-accent/15' : ''}`} style={{ animationDelay: `${i * 60}ms` }}>
                <Illustration item={item} locked={!done} className="size-13" />
              </span>
              <span className={`mt-1 text-xs font-extrabold first-letter:uppercase ${done ? '' : 'text-muted'}`}>{item.name}</span>
              <span className="text-[0.6875rem] text-muted">{formatWeight(item.weightKg, unit)}</span>
              <span className="sr-only">{done ? tr('Sudah terkumpul') : tr('Belum terkumpul')}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}
