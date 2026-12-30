import { tr } from './i18n'
export function formatClock(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = String(safe % 60).padStart(2, '0')
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`
}

export function formatDuration(startedAt: string, endedAt: string) {
  const minutes = Math.max(1, Math.round((Date.parse(endedAt) - Date.parse(startedAt)) / 60000))
  return minutes < 60 ? tr('{0} mnt', minutes) : `${Math.floor(minutes / 60)} ${tr('j')}${minutes % 60 ? tr(' {0} mnt', minutes % 60) : ''}`
}

/** Bentuk ringkas untuk baris daftar: "54m", "1j 01m". */
export function formatShortDuration(totalMinutes: number) {
  const minutes = Math.max(0, Math.round(totalMinutes))
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}${tr('j')} ${String(minutes % 60).padStart(2, '0')}m`
}

export const minutesOf = (startedAt: string, endedAt: string) => (Date.parse(endedAt) - Date.parse(startedAt)) / 60000
