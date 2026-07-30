import { destinationPoint, type LatLng } from './geo'
import { routeFoot, type OsrmRoute } from './osrm'

export type LoopOptions = {
  start: LatLng
  /** Target distance in meters. */
  targetDistanceM: number
  /** Preferred departure bearing in degrees (0 = north). Random if omitted. */
  bearingDeg?: number
  /** Number of intermediate vertices around the loop (3–8). */
  points?: number
  /** Relative tolerance (e.g. 0.08 = ±8%). */
  tolerance?: number
  /** Max radius-adjustment iterations. */
  maxIterations?: number
  signal?: AbortSignal
}

export type GeneratedLoop = OsrmRoute & {
  targetDistanceM: number
  bearingDeg: number
  iterations: number
  waypoints: LatLng[]
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

function buildWaypoints(
  start: LatLng,
  radiusM: number,
  bearingDeg: number,
  pointCount: number,
): LatLng[] {
  const waypoints: LatLng[] = [start]
  for (let i = 1; i <= pointCount; i++) {
    const angle = bearingDeg + (360 * i) / (pointCount + 1)
    waypoints.push(destinationPoint(start, angle, radiusM))
  }
  waypoints.push(start)
  return waypoints
}

/**
 * Generate a closed running loop near `start` aiming for `targetDistanceM`.
 *
 * Strategy: place intermediate points on a circle, route them on the OSM foot
 * network via OSRM, then iteratively scale the radius until the routed
 * distance is within tolerance of the target.
 */
export async function generateLoop(
  options: LoopOptions,
): Promise<GeneratedLoop> {
  const {
    start,
    targetDistanceM,
    signal,
    tolerance = 0.1,
    maxIterations = 6,
  } = options

  if (targetDistanceM < 500) {
    throw new Error('Distance minimale : 500 m.')
  }
  if (targetDistanceM > 50_000) {
    throw new Error('Distance maximale : 50 km.')
  }

  const pointCount = clamp(options.points ?? 4, 3, 8)
  const bearingDeg =
    options.bearingDeg ?? Math.floor(Math.random() * 360)

  // Circle circumference ≈ 2πr → initial radius for the target distance.
  // Roads are longer than the geometric circle, so start slightly smaller.
  let radiusM = (targetDistanceM / (2 * Math.PI)) * 0.85
  let best: GeneratedLoop | null = null
  let lastError: Error | null = null

  for (let iteration = 1; iteration <= maxIterations; iteration++) {
    signal?.throwIfAborted()

    const waypoints = buildWaypoints(start, radiusM, bearingDeg, pointCount)

    try {
      const route = await routeFoot(waypoints, signal)
      const candidate: GeneratedLoop = {
        ...route,
        targetDistanceM,
        bearingDeg,
        iterations: iteration,
        waypoints,
      }

      if (
        !best ||
        Math.abs(candidate.distanceM - targetDistanceM) <
          Math.abs(best.distanceM - targetDistanceM)
      ) {
        best = candidate
      }

      const ratio = candidate.distanceM / targetDistanceM
      if (Math.abs(ratio - 1) <= tolerance) {
        return candidate
      }

      // Avoid exploding / collapsing the search when routing is noisy.
      const scale = clamp(1 / ratio, 0.55, 1.75)
      radiusM *= scale
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      // Nudge radius and try again (network / unreachable points).
      radiusM *= 0.9
    }
  }

  if (best) return best
  throw lastError ?? new Error('Impossible de générer une boucle pour cette zone.')
}

/** Try several random bearings and keep the closest match. */
export async function generateBestLoop(
  options: Omit<LoopOptions, 'bearingDeg'> & { attempts?: number },
): Promise<GeneratedLoop> {
  const attempts = clamp(options.attempts ?? 3, 1, 6)
  let best: GeneratedLoop | null = null

  for (let i = 0; i < attempts; i++) {
    options.signal?.throwIfAborted()
    const loop = await generateLoop({
      ...options,
      bearingDeg: Math.floor(Math.random() * 360),
    })
    if (
      !best ||
      Math.abs(loop.distanceM - options.targetDistanceM) <
        Math.abs(best.distanceM - options.targetDistanceM)
    ) {
      best = loop
    }
    const ratio = loop.distanceM / options.targetDistanceM
    if (Math.abs(ratio - 1) <= (options.tolerance ?? 0.08)) {
      return loop
    }
  }

  return best!
}
