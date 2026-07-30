import { createMap, type MapController } from './map'
import {
  formatDistance,
  formatDuration,
  type LatLng,
} from '../lib/geo'
import { generateBestLoop, type GeneratedLoop } from '../lib/loop'
import { downloadGpx } from '../lib/gpx'

const PRESETS_KM = [5, 8, 10, 12, 15, 21]

type AppState = {
  start: LatLng | null
  distanceKm: number
  loop: GeneratedLoop | null
  loading: boolean
  error: string | null
}

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <div class="shell">
      <aside class="panel" aria-label="Contrôles">
        <header class="brand">
          <p class="brand__mark">RouteCourse</p>
          <p class="brand__tag">Boucles de course sur OpenStreetMap</p>
        </header>

        <section class="block">
          <h2 class="block__title">Départ</h2>
          <p class="block__hint">Cliquez sur la carte ou utilisez votre position.</p>
          <div class="row">
            <button type="button" class="btn btn--ghost" id="btn-locate">Ma position</button>
            <button type="button" class="btn btn--ghost" id="btn-clear" disabled>Effacer</button>
          </div>
          <p class="meta" id="start-label">Aucun point sélectionné</p>
        </section>

        <section class="block">
          <h2 class="block__title">Distance</h2>
          <div class="distance">
            <input
              id="distance-range"
              type="range"
              min="1"
              max="42"
              step="0.5"
              value="10"
              aria-valuetext="10 kilomètres"
            />
            <div class="distance__value">
              <input id="distance-input" type="number" min="0.5" max="50" step="0.1" value="10" />
              <span>km</span>
            </div>
          </div>
          <div class="presets" id="presets" role="group" aria-label="Distances fréquentes"></div>
        </section>

        <section class="block">
          <button type="button" class="btn btn--primary" id="btn-generate" disabled>
            Générer la boucle
          </button>
          <button type="button" class="btn btn--ghost" id="btn-regen" disabled>
            Autre variante
          </button>
        </section>

        <section class="block block--result" id="result" hidden>
          <h2 class="block__title">Parcours</h2>
          <dl class="stats">
            <div>
              <dt>Distance</dt>
              <dd id="stat-distance">—</dd>
            </div>
            <div>
              <dt>Durée estimée</dt>
              <dd id="stat-duration">—</dd>
            </div>
            <div>
              <dt>Écart cible</dt>
              <dd id="stat-delta">—</dd>
            </div>
          </dl>
          <button type="button" class="btn btn--accent" id="btn-export" disabled>
            Exporter GPX (Garmin)
          </button>
          <p class="meta">
            Importez le fichier dans Garmin Connect →
            <strong>Training → Courses → Import</strong>
            (pas Activities), puis envoyez le course à votre montre.
          </p>
        </section>

        <p class="status" id="status" role="status" aria-live="polite"></p>
        <footer class="foot">
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
          · Routage OSRM (profil foot)
        </footer>
      </aside>

      <main class="map-wrap">
        <div id="map" class="map" role="application" aria-label="Carte OpenStreetMap"></div>
        <div class="map-hint" id="map-hint">Cliquez pour poser le départ</div>
      </main>
    </div>
  `

  const state: AppState = {
    start: null,
    distanceKm: 10,
    loop: null,
    loading: false,
    error: null,
  }

  let abort: AbortController | null = null
  let mapCtrl: MapController | null = null

  const el = {
    locate: root.querySelector('#btn-locate') as HTMLButtonElement,
    clear: root.querySelector('#btn-clear') as HTMLButtonElement,
    generate: root.querySelector('#btn-generate') as HTMLButtonElement,
    regen: root.querySelector('#btn-regen') as HTMLButtonElement,
    exportBtn: root.querySelector('#btn-export') as HTMLButtonElement,
    range: root.querySelector('#distance-range') as HTMLInputElement,
    input: root.querySelector('#distance-input') as HTMLInputElement,
    presets: root.querySelector('#presets') as HTMLDivElement,
    startLabel: root.querySelector('#start-label') as HTMLParagraphElement,
    result: root.querySelector('#result') as HTMLElement,
    status: root.querySelector('#status') as HTMLParagraphElement,
    hint: root.querySelector('#map-hint') as HTMLElement,
    statDistance: root.querySelector('#stat-distance') as HTMLElement,
    statDuration: root.querySelector('#stat-duration') as HTMLElement,
    statDelta: root.querySelector('#stat-delta') as HTMLElement,
    map: root.querySelector('#map') as HTMLElement,
  }

  for (const km of PRESETS_KM) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'chip'
    button.textContent = `${km} km`
    button.dataset.km = String(km)
    button.addEventListener('click', () => setDistance(km))
    el.presets.append(button)
  }

  mapCtrl = createMap(el.map, (point) => setStart(point))

  function setDistance(km: number) {
    const value = Math.min(50, Math.max(0.5, Math.round(km * 10) / 10))
    state.distanceKm = value
    el.range.value = String(value)
    el.input.value = String(value)
    el.range.setAttribute('aria-valuetext', `${value} kilomètres`)
    for (const chip of el.presets.querySelectorAll('.chip')) {
      const active = Number((chip as HTMLElement).dataset.km) === value
      chip.classList.toggle('chip--active', active)
    }
  }

  function setStart(point: LatLng) {
    state.start = point
    mapCtrl?.setStart(point)
    el.startLabel.textContent = `${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`
    el.clear.disabled = false
    el.generate.disabled = state.loading
    el.hint.hidden = true
    setStatus('Départ posé. Choisissez une distance puis générez.')
  }

  function clearStart() {
    state.start = null
    state.loop = null
    mapCtrl?.clearRoute()
    el.startLabel.textContent = 'Aucun point sélectionné'
    el.clear.disabled = true
    el.generate.disabled = true
    el.regen.disabled = true
    el.exportBtn.disabled = true
    el.result.hidden = true
    el.hint.hidden = false
    setStatus('')
  }

  function setStatus(message: string, isError = false) {
    el.status.textContent = message
    el.status.classList.toggle('status--error', isError)
  }

  function showLoop(loop: GeneratedLoop) {
    state.loop = loop
    mapCtrl?.setRoute(loop.coordinates)
    mapCtrl?.fitRoute()

    const delta = loop.distanceM - loop.targetDistanceM
    const deltaLabel =
      `${delta >= 0 ? '+' : '−'}${formatDistance(Math.abs(delta))}` +
      ` (${((delta / loop.targetDistanceM) * 100).toFixed(1)} %)`

    el.statDistance.textContent = formatDistance(loop.distanceM)
    el.statDuration.textContent = formatDuration(loop.durationS)
    el.statDelta.textContent = deltaLabel
    el.result.hidden = false
    el.regen.disabled = false
    el.exportBtn.disabled = false
  }

  async function runGenerate() {
    if (!state.start || state.loading) return

    abort?.abort()
    abort = new AbortController()
    state.loading = true
    state.error = null
    el.generate.disabled = true
    el.regen.disabled = true
    el.exportBtn.disabled = true
    el.generate.textContent = 'Génération…'
    setStatus('Calcul de la boucle sur le réseau piéton OSM…')

    try {
      const loop = await generateBestLoop({
        start: state.start,
        targetDistanceM: state.distanceKm * 1000,
        attempts: 2,
        tolerance: 0.1,
        signal: abort.signal,
      })
      showLoop(loop)
      setStatus('Boucle prête. Exportez le GPX pour votre Garmin.')
    } catch (error) {
      if ((error as Error).name === 'AbortError') return
      const message =
        error instanceof Error ? error.message : 'Erreur inattendue.'
      state.error = message
      setStatus(message, true)
    } finally {
      state.loading = false
      el.generate.disabled = !state.start
      el.generate.textContent = 'Générer la boucle'
      el.regen.disabled = !state.loop
      el.exportBtn.disabled = !state.loop
    }
  }

  el.range.addEventListener('input', () => setDistance(Number(el.range.value)))
  el.input.addEventListener('change', () => setDistance(Number(el.input.value)))
  el.locate.addEventListener('click', () => {
    if (!navigator.geolocation) {
      setStatus('Géolocalisation indisponible sur ce navigateur.', true)
      return
    }
    setStatus('Localisation…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStart({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        mapCtrl?.map.setView(
          [pos.coords.latitude, pos.coords.longitude],
          14,
        )
      },
      () => setStatus('Impossible d’obtenir votre position.', true),
      { enableHighAccuracy: true, timeout: 12_000 },
    )
  })
  el.clear.addEventListener('click', clearStart)
  el.generate.addEventListener('click', () => void runGenerate())
  el.regen.addEventListener('click', () => void runGenerate())
  el.exportBtn.addEventListener('click', () => {
    if (!state.loop) return
    const km = (state.loop.distanceM / 1000).toFixed(1)
    downloadGpx({
      name: `Boucle ${km} km`,
      coordinates: state.loop.coordinates,
      activityType: 'running',
    })
    setStatus('Fichier GPX téléchargé.')
  })

  setDistance(10)

  // Nice entrance: try a gentle locate without forcing permission spam —
  // only center Europe-ish default already set; hint invites click.
  requestAnimationFrame(() => mapCtrl?.map.invalidateSize())
}
