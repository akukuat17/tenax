import { useRef, type KeyboardEvent, type PointerEvent, type WheelEvent } from 'react'

/** Geser satu jari, cubit dua jari, roda mouse, atau tombol panah. Geseran dalam piksel layar. */
export function useGesture(onPan: (dx: number, dy: number) => void, onZoom: (factor: number) => void) {
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const release = (event: PointerEvent) => void pointers.current.delete(event.pointerId)
  return {
    tabIndex: 0,
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    },
    onPointerMove: (event: PointerEvent) => {
      const last = pointers.current.get(event.pointerId)
      if (!last) return
      const now = { x: event.clientX, y: event.clientY }
      const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1]
      pointers.current.set(event.pointerId, now)
      if (!other) return onPan(now.x - last.x, now.y - last.y)
      const before = Math.hypot(last.x - other.x, last.y - other.y)
      if (before > 0) onZoom(Math.hypot(now.x - other.x, now.y - other.y) / before)
      // Titik tengah dua jari ikut menggeser.
      onPan((now.x - last.x) / 2, (now.y - last.y) / 2)
    },
    onPointerUp: release,
    onPointerCancel: release,
    onWheel: (event: WheelEvent) => onZoom(event.deltaY < 0 ? 1.08 : 0.93),
    onKeyDown: (event: KeyboardEvent) => {
      const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key]
      if (step) onPan(step[0], step[1])
      else if (event.key === '+' || event.key === '=') onZoom(1.08)
      else if (event.key === '-') onZoom(0.93)
      else return
      event.preventDefault()
    },
  }
}
