/** Geographic helpers (WGS84). */

export type LatLng = {
  lat: number
  lng: number
}

const EARTH_RADIUS_M = 6_371_000

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI
}

/** Great-circle distance in meters (Haversine). */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const φ1 = toRadians(a.lat)
  const φ2 = toRadians(b.lat)
  const Δφ = toRadians(b.lat - a.lat)
  const Δλ = toRadians(b.lng - a.lng)

  const h =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2

  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Destination point given start, bearing (deg) and distance (m). */
export function destinationPoint(
  start: LatLng,
  bearingDeg: number,
  distanceM: number,
): LatLng {
  const δ = distanceM / EARTH_RADIUS_M
  const θ = toRadians(bearingDeg)
  const φ1 = toRadians(start.lat)
  const λ1 = toRadians(start.lng)

  const sinφ1 = Math.sin(φ1)
  const cosφ1 = Math.cos(φ1)
  const sinδ = Math.sin(δ)
  const cosδ = Math.cos(δ)

  const sinφ2 = sinφ1 * cosδ + cosφ1 * sinδ * Math.cos(θ)
  const φ2 = Math.asin(sinφ2)
  const λ2 =
    λ1 +
    Math.atan2(Math.sin(θ) * sinδ * cosφ1, cosδ - sinφ1 * sinφ2)

  return {
    lat: toDegrees(φ2),
    lng: ((toDegrees(λ2) + 540) % 360) - 180,
  }
}

/** Path length along ordered coordinates. */
export function pathLengthMeters(points: LatLng[]): number {
  let total = 0
  for (let i = 1; i < points.length; i++) {
    total += distanceMeters(points[i - 1]!, points[i]!)
  }
  return total
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(2)} km`
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  if (m < 60) return `${m} min ${s.toString().padStart(2, '0')} s`
  const h = Math.floor(m / 60)
  const rem = m % 60
  return `${h} h ${rem.toString().padStart(2, '0')} min`
}
