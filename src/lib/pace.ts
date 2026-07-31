/** Running pace helpers. Values are seconds per kilometer. */

/** Typical recreational jogger pace (~6:00 / km). */
export const DEFAULT_PACE_S_PER_KM = 360

export const PACE_MIN_S_PER_KM = 210 // 3:30
export const PACE_MAX_S_PER_KM = 540 // 9:00

export const PACE_PRESETS_S_PER_KM = [270, 300, 330, 360, 390, 420] as const

export function clampPace(secondsPerKm: number): number {
  const stepped = Math.round(secondsPerKm / 5) * 5
  return Math.min(PACE_MAX_S_PER_KM, Math.max(PACE_MIN_S_PER_KM, stepped))
}

/** Format as m:ss / km (e.g. 6:00 / km). */
export function formatPace(secondsPerKm: number): string {
  const total = Math.round(secondsPerKm)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')} / km`
}

/** Estimated moving time from distance and pace. */
export function estimateDurationSeconds(
  distanceM: number,
  paceSPerKm: number,
): number {
  if (distanceM <= 0 || paceSPerKm <= 0) return 0
  return (distanceM / 1000) * paceSPerKm
}
