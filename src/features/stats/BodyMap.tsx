import { lazy, Suspense } from 'react'
import { tr } from '../../lib/i18n'
import type { MuscleSets } from '../../lib/muscles'
import { MUSCLES, type Muscle } from '../../types'
import { BodyMapFlat } from './BodyMapFlat'

const Body3D = lazy(() => import('./Body3D'))

/** Model 3D; gambar datar dipakai selagi memuat atau bila 3D tidak bisa ditampilkan. */
export function BodyMap({ sets }: { sets: MuscleSets }) {
  const trained = (Object.keys(MUSCLES) as Muscle[]).filter((m) => sets[m] > 0).map((m) => MUSCLES[m])
  const label = trained.length ? tr('Otot yang dilatih: {0}', trained.join(', ')) : tr('Belum ada otot yang dilatih')
  const flat = <BodyMapFlat sets={sets} className="h-72" />
  return (
    <div role="img" aria-label={label}>
      <Suspense fallback={flat}>
        <Body3D sets={sets} fallback={flat} />
      </Suspense>
    </div>
  )
}
