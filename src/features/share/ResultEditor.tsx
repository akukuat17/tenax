import { useEffect, useRef, useState } from 'react'
import { FullEditor } from '../../components/ui/FullEditor'
import { useGesture } from '../../hooks/useGesture'
import { tr } from '../../lib/i18n'
import { drawCard, PLACE_CENTER, type CardData, type CardOptions, type CardPlace } from '../../lib/shareCard'

interface Props {
  data: CardData
  options: CardOptions
  onClose: () => void
  onDone: (place: CardPlace) => void
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
/** Menempel ke tengah kalau sudah dekat. */
const snap = (v: number) => (Math.abs(v) < 0.015 ? 0 : v)

/** Hasil latihan bisa digeser dan diubah ukurannya langsung di atas gambar. */
export function ResultEditor({ data, options, onClose, onDone }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const raw = useRef(options.place ?? PLACE_CENTER)
  const [place, setPlace] = useState(raw.current)

  const update = (next: CardPlace) => {
    raw.current = next
    setPlace({ ...next, x: snap(next.x), y: snap(next.y) })
  }
  const gesture = useGesture(
    (dx, dy) => {
      const box = canvas.current?.getBoundingClientRect()
      if (box) update({ ...raw.current, x: clamp(raw.current.x + dx / box.width, -0.6, 0.6), y: clamp(raw.current.y + dy / box.height, -0.6, 0.6) })
    },
    (factor) => update({ ...raw.current, scale: clamp(raw.current.scale * factor, 0.3, 1.8) }),
  )

  useEffect(() => {
    if (canvas.current) drawCard(canvas.current, data, { ...options, place })
  }, [data, options, place])

  return (
    <FullEditor
      title={tr('Atur hasil')}
      onClose={onClose}
      onDone={() => onDone(place)}
      action={<button type="button" onClick={() => update(PLACE_CENTER)} className="min-h-11 rounded-full bg-white/15 px-4 text-sm font-bold">{tr('Atur ulang')}</button>}
    >
      <div {...gesture} aria-label={tr('Geser atau cubit hasil latihan')} onDoubleClick={() => update(PLACE_CENTER)} className="absolute inset-0 flex cursor-move touch-none items-center justify-center p-3 select-none">
        <canvas
          ref={canvas}
          className="max-h-full max-w-full rounded-2xl"
          style={options.style === 'bening' && !options.photo ? { background: 'repeating-conic-gradient(#3f444d 0 25%, #565c66 0 50%) 0 0 / 24px 24px' } : undefined}
        />
      </div>
    </FullEditor>
  )
}
