import { useSettings } from '../../context/SettingsContext'
import { tintSvg } from '../../lib/theme'
import type { ComparisonItem } from '../../types'

/** `locked` menampilkan bayangan polos, untuk benda yang belum terkumpul. */
export function Illustration({ item, locked = false, className = 'size-16' }: { item: ComparisonItem; locked?: boolean; className?: string }) {
  const { settings } = useSettings()
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 [&>svg]:size-full ${locked ? 'opacity-25 [filter:brightness(0)] dark:[filter:brightness(0)_invert(1)]' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: tintSvg(item.illustration, settings.accent) }}
    />
  )
}
