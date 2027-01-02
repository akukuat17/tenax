/** Posisi foto di dalam bingkai. zoom 1 = pas menutup bingkai; x dan y 0..1, 0,5 = tengah. */
export interface PhotoFit { zoom: number; x: number; y: number }

export const CENTERED: PhotoFit = { zoom: 1, x: 0.5, y: 0.5 }

/** Letak dan ukuran gambar (w×h) di bingkai (width×height). */
export function placePhoto(w: number, h: number, width: number, height: number, fit: PhotoFit) {
  const scale = Math.max(width / w, height / h) * fit.zoom
  return { left: (width - w * scale) * fit.x, top: (height - h * scale) * fit.y, width: w * scale, height: h * scale }
}

/** Zoom terkecil: seluruh foto masih terlihat di bingkai. */
export const containZoom = (w: number, h: number, width: number, height: number) =>
  Math.min(width / w, height / h) / Math.max(width / w, height / h)
