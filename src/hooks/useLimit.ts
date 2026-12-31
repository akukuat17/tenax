import { useState } from 'react'

const STEP = 60

/** Menampilkan daftar panjang sedikit demi sedikit. Jumlahnya kembali ke awal saat `key` (filter) berubah. */
export function useLimit(key: string) {
  const [state, setState] = useState({ key, limit: STEP })
  const limit = state.key === key ? state.limit : STEP
  return [limit, () => setState({ key, limit: limit + STEP })] as const
}
