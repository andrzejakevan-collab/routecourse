import type { LatLng } from './geo'

export type GpxExportOptions = {
  name: string
  coordinates: LatLng[]
  /** ISO timestamp used in metadata. */
  time?: Date
  activityType?: 'running' | 'cycling' | 'hiking'
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

/**
 * Build a Garmin Connect–compatible GPX 1.1 course (track).
 * Import via Training → Courses → Import (not Activities).
 */
export function buildGpx(options: GpxExportOptions): string {
  const { name, coordinates, activityType = 'running' } = options
  const time = (options.time ?? new Date()).toISOString()
  const safeName = escapeXml(name)

  const points = coordinates
    .map(
      (p) =>
        `      <trkpt lat="${p.lat.toFixed(6)}" lon="${p.lng.toFixed(6)}"></trkpt>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="RouteCourse" xmlns="http://www.topografix.com/GPX/1/1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${safeName}</name>
    <time>${time}</time>
  </metadata>
  <trk>
    <name>${safeName}</name>
    <type>${activityType}</type>
    <trkseg>
${points}
    </trkseg>
  </trk>
</gpx>
`
}

export function downloadGpx(options: GpxExportOptions): void {
  const xml = buildGpx(options)
  const blob = new Blob([xml], { type: 'application/gpx+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const slug = options.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
  anchor.href = url
  anchor.download = `${slug || 'boucle'}.gpx`
  anchor.click()
  URL.revokeObjectURL(url)
}
