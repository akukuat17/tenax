/**
 * Berkas animasi 3D tidak ikut di dalam aplikasi: diunduh dari repo asalnya saat pertama
 * dipakai, lalu disimpan di perangkat. Alamatnya dikunci ke satu commit supaya isinya tetap.
 */
export const DATA_URL =
  'https://raw.githubusercontent.com/cihataykas/talktofit-3d-exercises/8fc05f3660be8f147a9da154aa6e653af374ee83/data'

const CACHE = 'tenax-animasi'
const open = () => (typeof caches === 'undefined' ? Promise.resolve(null) : caches.open(CACHE).catch(() => null))

/** Ambil dari simpanan perangkat; kalau belum ada, unduh lalu simpan. */
export async function cachedFetch(url: string, signal?: AbortSignal): Promise<Response> {
  const cache = await open()
  const saved = await cache?.match(url)
  if (saved) return saved
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`${response.status} for ${url}`)
  // Penyimpanan penuh tidak boleh menggagalkan animasi.
  await cache?.put(url, response.clone()).catch(() => undefined)
  return response
}

/** Jumlah gerakan yang animasinya sudah tersimpan untuk satu model. */
export async function savedCount(sex: string) {
  const keys = (await (await open())?.keys()) ?? []
  return keys.filter((request) => request.url.endsWith(`-${sex}.bin`) && request.url.includes('/clips/')).length
}

/** Nama rig dan alat yang dipakai satu berkas gerakan. */
export function partsOf(bytes: ArrayBuffer) {
  const start = new DataView(bytes).getUint32(4, true)
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 8, start - 8)).replace(/\0+$/, '')) as {
    rig: string
    prop?: string
    stationary?: string
    pieces?: [string, ...number[]][]
    rigid?: string[]
  }
  const equipment = [header.prop, header.stationary, ...(header.pieces ?? []).map((piece) => piece[0]), ...(header.rigid ?? [])]
  return [
    `rigs/${header.rig}`,
    ...equipment.filter(Boolean).map((name) => `equipment/${name}`),
  ]
}

/** Simpan semua animasi satu model supaya bisa dipakai tanpa internet. Yang sudah ada dilewati. */
export async function downloadAll(sex: string, ids: string[], onProgress: (done: number) => void, signal: AbortSignal) {
  if (typeof caches === 'undefined') throw new Error('Cache tidak tersedia')
  await navigator.storage?.persist?.().catch(() => false)
  const shared = new Set<string>()
  let next = 0
  let done = 0
  const get = async (path: string) => {
    const response = await cachedFetch(`${DATA_URL}/${path}`, signal)
    return response.arrayBuffer()
  }
  const worker = async () => {
    while (next < ids.length && !signal.aborted) {
      const clip = await get(`clips/${ids[next++]}-${sex}.bin`)
      for (const part of partsOf(clip)) {
        if (shared.has(part)) continue
        await Promise.all([get(`${part}.json`), get(`${part}.bin`)])
        shared.add(part)
      }
      onProgress(++done)
    }
  }
  await get(`skins/${sex}.jpg`)
  await Promise.all(Array.from({ length: 6 }, worker))
  // cachedFetch mengabaikan penyimpanan yang gagal, jadi hasilnya diperiksa di sini.
  if (!signal.aborted && (await savedCount(sex)) < ids.length) throw new Error('Penyimpanan penuh')
}
