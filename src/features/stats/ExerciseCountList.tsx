import { Link } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { tr } from '../../lib/i18n'
import type { exerciseCounts } from './summary'

export function ExerciseCountList({ items }: { items: ReturnType<typeof exerciseCounts> }) {
  if (!items.length) return <p className="py-4 text-sm text-muted">{tr('Belum ada latihan di periode ini.')}</p>
  return (
    <ol className="border-t border-line">
      {items.map((item, i) => (
        <li key={item.id} className="border-b border-line last:border-0">
          <Link to={`/latihan/${item.id}`} className="flex min-h-14 items-center gap-3 py-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-raised text-sm font-extrabold tabular-nums">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-extrabold">{item.name}</span>
              <span className="block text-xs text-muted">{tr('{0} kali', item.count)}</span>
            </span>
            <Icon name="chevron" className="size-5 text-muted" />
          </Link>
        </li>
      ))}
    </ol>
  )
}
