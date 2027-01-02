import { CENTERED, placePhoto, type PhotoFit } from './photoFit'

const blank = (width: number, height: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

/** Memotong sesuai pengaturan lalu mengecilkan, supaya muat di localStorage. */
async function crop(file: Blob, width: number, height: number, fit: PhotoFit, quality: number) {
  const image = await createImageBitmap(file)
  const canvas = blank(width, height)
  const p = placePhoto(image.width, image.height, width, height, fit)
  canvas.getContext('2d')!.drawImage(image, p.left, p.top, p.width, p.height)
  image.close()
  return canvas.toDataURL('image/jpeg', quality)
}

export const squarePhoto = (file: Blob, fit: PhotoFit = CENTERED, size = 320) => crop(file, size, size, fit, 0.85)

/** Foto progres: bentuk asli dipertahankan, sisi terpanjang paling besar `max`. */
export const progressPhoto = (file: Blob, aspect: number, fit: PhotoFit = CENTERED, max = 720) =>
  crop(file, Math.round(aspect >= 1 ? max : max * aspect), Math.round(aspect >= 1 ? max / aspect : max), fit, 0.7)

/** Putar 90° searah jarum jam. Sisi terpanjang dibatasi supaya ringan. */
export async function rotatePhoto(file: Blob, max = 2048): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(image.width, image.height))
  const w = Math.round(image.width * scale)
  const h = Math.round(image.height * scale)
  const canvas = blank(h, w)
  const ctx = canvas.getContext('2d')!
  ctx.translate(h, 0)
  ctx.rotate(Math.PI / 2)
  ctx.drawImage(image, 0, 0, w, h)
  image.close()
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('rotate'))), 'image/jpeg', 0.92))
}
