import { Dropdown } from '../../components/ui/Dropdown'
import { tr } from '../../lib/i18n'
import { useState } from 'react'
import { Link, Outlet, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { FIELD } from '../../components/ui/fields'
import { Icon } from '../../components/ui/Icon'
import { useLimit } from '../../hooks/useLimit'
import { useExercises } from '../../hooks/useExercises'
import { MUSCLE_GROUPS, STRETCH, filterExercises, labelOf } from '../../lib/exerciseFilter'
import { EQUIPMENT } from '../../types'
import { ExerciseForm } from './ExerciseForm'

export function ExerciseListPage() {
  const exercises = useExercises()
  const [params, setParams] = useSearchParams()
  const [adding, setAdding] = useState(false)
  const query = params.get('cari') ?? ''
  const group = params.get('otot') ?? ''
  const equipment = params.get('alat') ?? ''

  const setFilter = (key: string, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const shown = filterExercises(exercises, query, group, equipment)
  const [limit, more] = useLimit(`${query}|${group}|${equipment}`)
  const filtered = Boolean(query || group || equipment)
  const builtIn = exercises.filter((e) => !e.isCustom).length
  const custom = exercises.length - builtIn

  return (
    <>
      <PageHeader title={tr('Daftar Latihan')}>
        <Button className="text-sm" onClick={() => setAdding(true)}>
          <Icon name="plus" className="size-5" />{' '}{tr('Tambah')}
        </Button>
      </PageHeader>

      <label className="relative mt-1 block">
        <span className="sr-only">{tr('Cari latihan')}</span>
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted">
          <Icon name="search" className="size-5" />
        </span>
        <input type="search" className={`${FIELD} min-h-12 !pl-11 text-sm`} placeholder={tr('Cari latihan, otot, atau alat...')} value={query} onChange={(e) => setFilter('cari', e.target.value)} />
      </label>

      <div role="group" aria-label={tr('Filter otot')} className="mt-3 flex flex-wrap gap-2">
        {[['', tr('Semua')], ...Object.entries(MUSCLE_GROUPS).map(([key, value]) => [key, value.label]), [STRETCH, tr('Peregangan')]].map(([key, label]) => (
          <Chip key={key} active={group === key} onClick={() => setFilter('otot', key)}>
            {label}
          </Chip>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs font-bold text-muted" aria-live="polite">
          {filtered ? tr('{0} gerakan ditemukan', shown.length) : tr('{0} Gerakan Bawaan{1}', builtIn, custom ? tr(' · {0} buatanmu', custom) : '')}
        </p>
        <Dropdown
          label={tr('Filter alat')}
          className="min-h-11 rounded-full border border-line bg-surface pr-3 pl-4 text-xs font-bold"
          value={equipment}
          options={[{ value: '', label: tr('Semua Alat') }, ...Object.entries(EQUIPMENT).map(([value, label]) => ({ value, label }))]}
          onChange={(v) => setFilter('alat', v)}
        />
      </div>

      {shown.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            title={tr('Tidak ada latihan')}
            message={tr('Coba kata kunci atau filter lain, atau tambahkan latihanmu sendiri.')}
            action={<Button variant="secondary" onClick={() => setParams({}, { replace: true })}>{tr('Hapus filter')}</Button>}
          />
        </div>
      ) : (
        <ul className="mt-2 grid grid-cols-1 md:gap-x-6 md:grid-cols-2 xl:grid-cols-3">
          {shown.slice(0, limit).map((item) => (
            <li key={item.id} className="min-w-0">
              <Link to={{ pathname: `/latihan/${item.id}`, search: params.toString() }} className="flex min-h-16 items-center gap-3 border-b border-line py-3 hover:text-accent-ink">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold break-words">{item.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {labelOf(item)} • {EQUIPMENT[item.equipment]}
                    {item.isCustom && tr(' • Buatanmu')}
                  </span>
                </span>
                <span className="shrink-0 text-muted">
                  <Icon name="chevron" className="size-5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {shown.length > limit && (
        <Button variant="secondary" className="mt-3 w-full" onClick={more}>{tr('Tampilkan lebih banyak ({0} lagi)', shown.length - limit)}</Button>
      )}

      {adding && <ExerciseForm existingNames={exercises.map((e) => e.name)} onClose={() => setAdding(false)} />}
      <Outlet />
    </>
  )
}
