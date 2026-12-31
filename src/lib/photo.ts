/** Memotong foto jadi persegi kecil di perangkat, supaya muat di localStorage. */
export async function squarePhoto(file: Blob, size = 256): Promise<string> {
  const image = await createImageBitmap(file)
  const side = Math.min(image.width, image.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  canvas.getContext('2d')!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size)
  image.close()
  return canvas.toDataURL('image/jpeg', 0.85)
}

/** Mengecilkan foto progres tanpa memotong. localStorage hanya beberapa MB. */
export async function fitPhoto(file: Blob, max = 720): Promise<string> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return canvas.toDataURL('image/jpeg', 0.7)
}
