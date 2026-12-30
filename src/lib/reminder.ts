import { SEED_PREFIX } from '../data/seed'
import type { Settings, Workout } from '../types'

const DAY = 86_400_000
const MIN_WORKOUTS = 5

/** Ingatkan kalau belum pernah dicadangkan, atau sudah 30 hari dan ada latihan baru. */
export function needsBackup(workouts: Workout[], { lastBackupAt, backupSnoozedAt }: Settings, now = Date.now()) {
  const own = workouts.filter((w) => !w.id.startsWith(SEED_PREFIX))
  if (own.length < MIN_WORKOUTS) return false
  if (backupSnoozedAt && now - Date.parse(backupSnoozedAt) < 7 * DAY) return false
  if (!lastBackupAt) return true
  const last = Date.parse(lastBackupAt)
  return now - last > 30 * DAY && own.some((w) => Date.parse(w.endedAt) > last)
}
