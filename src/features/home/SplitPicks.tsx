import { RoutinePreview } from '../routines/RoutinePreview'
import { useState } from 'react'
import { SPLITS } from '../../data/templates'
import { Icon } from '../../components/ui/Icon'
import { tr } from '../../lib/i18n'
import { CATEGORIES, type RoutineTemplate } from '../../types'

const KEY = 'tenax:split'
const LEVELS = { pemula: tr('Pemula'), menengah: tr('Menengah') }

function savedSplit() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/** Rekomendasi latihan, dikelompokkan menurut split. Pilihan terakhir diingat. */
export function SplitPicks({ title }: { title: string }) {
  const [key, setKey] = useState(savedSplit)
  const [preview, setPreview] = useState<RoutineTemplate | null>(null)
  const split = SPLITS.find((s) => s.key === key) ?? SPLITS[0]

  const choose = (next: string) => {
    setKey(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Hanya kenyamanan; tanpa penyimpanan pilihan kembali ke awal.
    }
  }

  return (
    <section>
      <h2 className="font-extrabold">{title}</h2>
      <div role="group" aria-label={tr('Pilih split')} className="-mx-1 mt-1 flex flex-wrap gap-2 p-1">
        {SPLITS.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={s.key === split.key}
            onClick={() => choose(s.key)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-xs font-bold transition-colors ${
              s.key === split.key ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-muted'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <p className="mt-1 text-xs text-muted">{split.note}</p>
      <ul key={split.key} className="hal-muncul mt-2 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {split.days.map((t) => (
          <li key={t.id} className="min-w-0">
            <button type="button" aria-label={tr('Lihat {0}', t.name)} onClick={() => setPreview(t)} className="bg-obsidian flex h-full min-h-40 w-full flex-col items-start rounded-3xl p-4 text-left text-white">
              {t.category && (
                <span className="rounded-full bg-accent/20 px-2.5 py-1 text-[0.625rem] font-extrabold text-accent">{CATEGORIES[t.category]}</span>
              )}
              <span className="mt-3 text-sm font-extrabold">{t.name}</span>
              <span className="mt-1 text-[0.6875rem] text-muted">{t.description}</span>
              <span className="mt-auto flex w-full items-end justify-between gap-1 pt-3">
                <span className="text-[0.6875rem] text-muted">{t.minutes}{' '}{tr('mnt •')}{' '}{LEVELS[t.level]}</span>
                <Icon name="chevron" className="size-5 text-accent" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {preview && <RoutinePreview routine={preview} template onClose={() => setPreview(null)} />}
    </section>
  )
}
