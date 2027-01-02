import { useEffect, useRef, useState } from 'react'
import { useGesture } from '../../hooks/useGesture'
import { tr } from '../../lib/i18n'
import { rotatePhoto } from '../../lib/photo'
import { CENTERED, containZoom, placePhoto, type PhotoFit } from '../../lib/photoFit'
import { FullEditor } from './FullEditor'

interface Props {
  file: Blob
  /** Lebar dibagi tinggi bingkai. */
  aspect: number
  /** Bingkai mengikuti bentuk foto itu sendiri (foto progres). */
  followPhoto?: boolean
  initial?: PhotoFit
  /** Boleh diperkecil sampai seluruh foto terlihat. */
  allowSmaller?: boolean
  round?: boolean
  onClose: () => void
  /** `file` berbeda dari yang masuk bila foto diputar. */
  onDone: (fit: PhotoFit, file: Blob) => void
}

const MAX_ZOOM = 4
const clamp = (v: number) => Math.min(1, Math.max(0, v))

/** Geser dan cubit untuk mengatur foto; ketuk dua kali untuk mengulang. */
export function PhotoAdjust({ file: original, aspect: given, followPhoto = false, initial = CENTERED, allowSmaller = false, round = false, onClose, onDone }: Props) {
  const [file, setFile] = useState(original)
  const [url, setUrl] = useState('')
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [fit, setFit] = useState(initial)
  const frame = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const made = URL.createObjectURL(file)
    setUrl(made)
    return () => URL.revokeObjectURL(made)
  }, [file])

  const aspect = followPhoto && size ? size.w / size.h : given

  const pan = (dx: number, dy: number) => {
    const box = frame.current?.getBoundingClientRect()
    if (!box || !size) return
    setFit((f) => {
      const p = placePhoto(size.w, size.h, box.width, box.height, f)
      const freeX = box.width - p.width
      const freeY = box.height - p.height
      return {
        ...f,
        x: Math.abs(freeX) < 1 ? f.x : clamp(f.x + dx / freeX),
        y: Math.abs(freeY) < 1 ? f.y : clamp(f.y + dy / freeY),
      }
    })
  }
  const zoom = (factor: number) => {
    const min = size && allowSmaller ? containZoom(size.w, size.h, aspect, 1) : 1
    setFit((f) => ({ ...f, zoom: Math.min(MAX_ZOOM, Math.max(min, f.zoom * factor)) }))
  }
  const gesture = useGesture(pan, zoom)
  const shown = size && placePhoto(size.w, size.h, aspect, 1, fit)

  const rotate = async () => {
    const turned = await rotatePhoto(file)
    setSize(null)
    setFit(CENTERED)
    setFile(turned)
  }

  return (
    <FullEditor
      title={tr('Atur foto')}
      onClose={onClose}
      onDone={() => onDone(fit, file)}
      ready={!!size}
      action={
        <button type="button" onClick={rotate} className="min-h-11 rounded-full bg-white/15 px-4 text-sm font-bold">↻ {tr('Putar')}</button>
      }
    >
      <div {...gesture} aria-label={tr('Geser atau cubit foto')} onDoubleClick={() => setFit(CENTERED)} className="absolute inset-0 flex cursor-move touch-none items-center justify-center select-none">
        <div
          ref={frame}
          className="relative max-w-[92%]"
          style={{ aspectRatio: aspect, width: `min(92%, ${(aspect * 68).toFixed(2)}dvh)` }}
        >
          {url && (
            <img
              src={url}
              alt=""
              draggable={false}
              onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
              className="absolute max-w-none"
              style={shown ? { left: `${(shown.left / aspect) * 100}%`, top: `${shown.top * 100}%`, width: `${(shown.width / aspect) * 100}%`, height: `${shown.height * 100}%` } : { opacity: 0 }}
            />
          )}
          {/* Bagian di luar bingkai diredupkan. */}
          <div aria-hidden="true" className={`pointer-events-none absolute inset-0 border border-white/70 shadow-[0_0_0_100vmax_rgba(0,0,0,0.65)] ${round ? 'rounded-full' : ''}`} />
        </div>
      </div>
    </FullEditor>
  )
}
