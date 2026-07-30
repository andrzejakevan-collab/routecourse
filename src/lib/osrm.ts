import type { LatLng } from './geo'

const OSRM_BASE =
  import.meta.env.VITE_OSRM_URL?.replace(/\/$/, '') ||
  'https://router.project-osrm.org'

export type OsrmRoute = {
  coordinates: LatLng[]
  distanceM: number
  durationS: number
}

type OsrmResponse = {
  code: string
  message?: string
  routes?: Array<{
    distance: number
    duration: number
    geometry: {
      coordinates: [number, number][]
    }
  }>
}

/**
 * Route along ordered waypoints using the OSRM foot profile (suitable for running).
 * Points must be closed by the caller if a loop is desired.
 */
export async function routeFoot(
  waypoints: LatLng[],
  signal?: AbortSignal,
): Promise<OsrmRoute> {
  if (waypoints.length < 2) {
    throw new Error('Au moins 2 points sont nécessaires pour le routage.')
  }

  const coords = waypoints
    .map((p) => `${p.lng.toFixed(6)},${p.lat.toFixed(6)}`)
    .join(';')

  const url =
    `${OSRM_BASE}/route/v1/foot/${coords}` +
    '?overview=full&geometries=geojson&steps=false'

  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`OSRM HTTP ${response.status}`)
  }

  const data = (await response.json()) as OsrmResponse
  if (data.code !== 'Ok' || !data.routes?.[0]) {
    throw new Error(data.message || 'Aucun itinéraire trouvé sur le réseau piéton.')
  }

  const route = data.routes[0]
  return {
    distanceM: route.distance,
    durationS: route.duration,
    coordinates: route.geometry.coordinates.map(([lng, lat]) => ({
      lat,
      lng,
    })),
  }
}
