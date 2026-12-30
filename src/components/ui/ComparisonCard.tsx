import { tr } from '../../lib/i18n'
import { Link } from 'react-router-dom'
import { compareVolume } from '../../lib/comparison'
import { Illustration } from './Illustration'

export function ComparisonCard({ volumeKg, eyebrow }: { volumeKg: number; eyebrow: string }) {
  const result = compareVolume(volumeKg)
  if (!result) return null
  return (
    <Link to="/koleksi" className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4">
      <span className="muncul flex size-16 shrink-0 items-center justify-center rounded-full bg-accent/15">
        <Illustration item={result.item} className="size-13" />
      </span>
      <span className="min-w-0">
        <span className="block text-[0.6875rem] font-extrabold tracking-wider text-accent-ink uppercase">{eyebrow}</span>
        <span className="block text-sm font-extrabold">{tr('Kamu mengangkat setara')}{' '}{result.label}</span>
        <span className="block text-xs text-muted">{tr('Lihat koleksi benda →')}</span>
      </span>
    </Link>
  )
}
