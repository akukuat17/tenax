import { tr } from '../../lib/i18n'
import { Link } from 'react-router-dom'
import { useSettings } from '../../context/SettingsContext'
import { formatDate } from '../../lib/dates'
import { progressPoints, trackedExercises } from '../../lib/progress'
import { KIND_LABELS, type Bests } from '../../lib/records'
import { formatWeight } from '../../lib/units'
import type { Workout } from '../../types'

export function RecordsList({ history }: { history: Workout[] }) {
  const { unit } = useSettings().settings
  const cards = trackedExercises(history).flatMap((exercise) => {
    const points = progressPoints(history, exercise.id)
    const rows = (Object.keys(KIND_LABELS) as (keyof Bests)[]).flatMap((kind) => {
      const value = Math.max(...points.map((p) => p[kind]))
      // Tanggal pertama kali angka itu dicapai.
      const first = points.find((p) => p[kind] === value)
      return value > 0 && first ? [{ kind, value, point: first }] : []
    })
    return rows.length ? [{ ...exercise, rows }] : []
  })

  if (cards.length === 0) return <p className="mt-3 text-sm text-muted">{tr('Rekor muncul setelah kamu mencatat set berbeban.')}</p>

  return (
    <ul className="mt-3 grid grid-cols-1 gap-3">
      {cards.map((card) => (
        <li key={card.id} className="rounded-2xl bg-raised/60 p-3">
          <h3 className="text-sm font-extrabold">{card.name}</h3>
          <ul className="mt-1">
            {card.rows.map((row) => (
              <li key={row.kind}>
                <Link to={`/riwayat/${row.point.workoutId}`} className="flex min-h-11 items-center justify-between gap-3 border-t border-line">
                  <span>
                    <span className="block text-sm">{KIND_LABELS[row.kind]}</span>
                    <span className="block text-xs text-muted">{formatDate(new Date(row.point.time).toISOString())}</span>
                  </span>
                  <span className="text-sm font-extrabold whitespace-nowrap">{formatWeight(row.value, unit)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
