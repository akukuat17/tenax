import { intensity, REGIONS, SILHOUETTE, type View } from '../../lib/bodyMap'
import type { MuscleSets } from '../../lib/muscles'
import type { Muscle } from '../../types'

export function BodyMapFlat({ sets, className = 'h-56' }: { sets: MuscleSets; className?: string }) {
  return (
    <div className="flex justify-center gap-8">
      {(['depan', 'belakang'] as View[]).map((view) => (
        <svg key={view} viewBox="0 0 100 200" className={className} aria-hidden="true">
          {[undefined, 'matrix(-1 0 0 1 100 0)'].map((transform) => (
            <g key={transform ?? 'kiri'} transform={transform}>
              {SILHOUETTE.map((d) => <path key={d} d={d} fill="var(--line)" />)}
              {REGIONS[view].map(([muscle, d]) => {
                const strength = intensity(sets, muscle)
                return <path key={muscle} d={d} fill={strength ? 'var(--accent)' : 'var(--muted)'} opacity={strength || 0.25} />
              })}
            </g>
          ))}
        </svg>
      ))}
    </div>
  )
}
