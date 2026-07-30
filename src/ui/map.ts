import L from 'leaflet'
import type { LatLng } from '../lib/geo'

export type MapController = {
  map: L.Map
  setStart: (point: LatLng) => void
  setRoute: (coordinates: LatLng[]) => void
  clearRoute: () => void
  fitRoute: () => void
  destroy: () => void
}

const START_ICON = L.divIcon({
  className: 'rc-marker',
  html: '<span class="rc-marker__dot" aria-hidden="true"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

export function createMap(
  container: HTMLElement,
  onStartPick: (point: LatLng) => void,
): MapController {
  const map = L.map(container, {
    zoomControl: false,
    attributionControl: true,
  }).setView([48.8566, 2.3522], 13)

  L.control.zoom({ position: 'bottomright' }).addTo(map)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map)

  let startMarker: L.Marker | null = null
  let routeLayer: L.Polyline | null = null

  map.on('click', (event: L.LeafletMouseEvent) => {
    onStartPick({ lat: event.latlng.lat, lng: event.latlng.lng })
  })

  return {
    map,
    setStart(point) {
      if (startMarker) {
        startMarker.setLatLng([point.lat, point.lng])
      } else {
        startMarker = L.marker([point.lat, point.lng], {
          icon: START_ICON,
          title: 'Point de départ',
        }).addTo(map)
      }
      map.panTo([point.lat, point.lng])
    },
    setRoute(coordinates) {
      const latLngs = coordinates.map(
        (p) => [p.lat, p.lng] as L.LatLngExpression,
      )
      if (routeLayer) {
        routeLayer.setLatLngs(latLngs)
      } else {
        routeLayer = L.polyline(latLngs, {
          color: '#e85d04',
          weight: 5,
          opacity: 0.92,
          lineJoin: 'round',
          lineCap: 'round',
          className: 'rc-route-line',
        }).addTo(map)
      }
    },
    clearRoute() {
      routeLayer?.remove()
      routeLayer = null
    },
    fitRoute() {
      if (!routeLayer) return
      map.fitBounds(routeLayer.getBounds(), {
        padding: [48, 48],
        maxZoom: 15,
      })
    },
    destroy() {
      map.remove()
    },
  }
}
