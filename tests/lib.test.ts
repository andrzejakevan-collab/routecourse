import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  destinationPoint,
  distanceMeters,
  formatDistance,
  formatDuration,
  pathLengthMeters,
} from '../src/lib/geo.ts'
import { buildGpx } from '../src/lib/gpx.ts'
import {
  clampPace,
  estimateDurationSeconds,
  formatPace,
  PACE_MAX_S_PER_KM,
  PACE_MIN_S_PER_KM,
} from '../src/lib/pace.ts'

const LILLE = { lat: 50.6292, lng: 3.0573 }
const PARIS = { lat: 48.8566, lng: 2.3522 }

describe('geo', () => {
  it('distance Lille–Paris ≈ 204 km', () => {
    const d = distanceMeters(LILLE, PARIS)
    assert.ok(d > 200_000 && d < 210_000, `distance inattendue : ${d}`)
  })

  it('distance d’un point à lui-même = 0', () => {
    assert.equal(distanceMeters(LILLE, LILLE), 0)
  })

  it('destinationPoint puis distanceMeters retombent sur la distance demandée', () => {
    const dest = destinationPoint(LILLE, 90, 5_000)
    const d = distanceMeters(LILLE, dest)
    assert.ok(Math.abs(d - 5_000) < 1, `écart trop grand : ${d}`)
    assert.ok(dest.lng > LILLE.lng, 'cap 90° = vers l’est')
  })

  it('pathLengthMeters additionne les segments', () => {
    const total = pathLengthMeters([LILLE, PARIS, LILLE])
    assert.ok(Math.abs(total - 2 * distanceMeters(LILLE, PARIS)) < 0.001)
    assert.equal(pathLengthMeters([]), 0)
    assert.equal(pathLengthMeters([LILLE]), 0)
  })

  it('formatDistance et formatDuration', () => {
    assert.equal(formatDistance(850), '850 m')
    assert.equal(formatDistance(12_345), '12.35 km')
    assert.equal(formatDuration(125), '2 min 05 s')
    assert.equal(formatDuration(3_900), '1 h 05 min')
  })
})

describe('gpx', () => {
  it('génère un GPX 1.1 avec les points et le nom échappé', () => {
    const xml = buildGpx({
      name: 'Boucle <test> & "guillemets"',
      coordinates: [LILLE, PARIS],
      time: new Date('2026-07-31T08:00:00Z'),
    })
    assert.match(xml, /<gpx version="1\.1"/)
    assert.match(xml, /Boucle &lt;test&gt; &amp; &quot;guillemets&quot;/)
    assert.match(xml, /<trkpt lat="50\.629200" lon="3\.057300"><\/trkpt>/)
    assert.match(xml, /<type>running<\/type>/)
    assert.match(xml, /<time>2026-07-31T08:00:00\.000Z<\/time>/)
  })
})

describe('pace', () => {
  it('clampPace borne et arrondit au pas de 5 s', () => {
    assert.equal(clampPace(100), PACE_MIN_S_PER_KM)
    assert.equal(clampPace(999), PACE_MAX_S_PER_KM)
    assert.equal(clampPace(362), 360)
    assert.equal(clampPace(363), 365)
  })

  it('formatPace et estimateDurationSeconds', () => {
    assert.equal(formatPace(360), '6:00 / km')
    assert.equal(formatPace(275), '4:35 / km')
    assert.equal(estimateDurationSeconds(10_000, 360), 3_600)
    assert.equal(estimateDurationSeconds(0, 360), 0)
    assert.equal(estimateDurationSeconds(10_000, 0), 0)
  })
})
