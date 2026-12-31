import { useSettings } from '../../context/SettingsContext'
import { tr } from '../../lib/i18n'
import { formatShortDuration } from '../../lib/time'
import { formatNumber, formatWeight } from '../../lib/units'
import type { totals } from './summary'

type Totals = ReturnType<typeof totals>

/** Empat angka utama beserta selisihnya dari periode sebelumnya. */
export function TotalsGrid({ now, before }: { now: Totals; before: Totals }) {
  const { unit } = useSettings().settings
  const items: [string, keyof Totals, (v: number) => string][] = [
    [tr('Latihan'), 'count', (v) => formatNumber(v)],
    [tr('Durasi'), 'minutes', (v) => formatShortDuration(v)],
    [tr('Volume'), 'volume', (v) => formatWeight(v, unit)],
    [tr('Set'), 'sets', (v) => formatNumber(v)],
  ]
  return (
    <dl className="grid grid-cols-2 gap-x-4">
      {items.map(([label, key, format]) => {
        const change = now[key] - before[key]
        return (
          <div key={key} className="border-t border-line py-3">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-lg font-extrabold tabular-nums">{format(now[key])}</dd>
            <dd className="text-xs font-bold text-muted tabular-nums">
              {change === 0 ? tr('Sama seperti sebelumnya') : `${change > 0 ? '↑' : '↓'} ${format(Math.abs(change))}`}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
