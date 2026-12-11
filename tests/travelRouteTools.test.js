import test from 'node:test'
import assert from 'node:assert/strict'
import { applyTravelRouteRepairs, buildTravelRoute, createTravelLeg, lookupTravelLeg } from '../src/services/travelRouteTools.js'

const stops = [
  { name: 'Old Tower', latitude: 0, longitude: 0, city: 'Westport' },
  { name: 'Upper Gardens', latitude: 0, longitude: 3, city: 'Eastport' },
  { name: 'Museum', latitude: 0, longitude: 0.5, city: 'Westport' },
]
const day = { morning: 'Visit Old Tower.', afternoon: 'Visit Upper Gardens.', evening: 'Visit Museum.' }

test('matches complete catalog names in order, accepts zero coordinates and handles calendar rollover', () => {
  const route = buildTravelRoute([day, { morning: 'Visit Old Towering Gate.' }], stops, { startDate: '2028-02-29', transport: 'driving' })
  assert.deepEqual(route.days.map(d => d.date), ['2028-02-29', '2028-03-01'])
  assert.equal(route.days[0].stops.length, 3)
  assert.equal(route.days[1].stops.length, 0)
  assert.equal(route.days[0].legs[0].distanceKm, 333.6)
  assert.match(route.days[0].warnings.join(' '), /intercity/)
  assert.equal(route.days[0].legs[0].status, 'estimated')
  assert.equal(buildTravelRoute([day], stops, { startDate: '2027-02-29' }).days[0].date, null)
})

test('bounded repair revises the actual day slots without mutating the original; a second pass is stable', () => {
  const original = [day]
  const options = { transport: 'walking' }
  const check = buildTravelRoute(original, stops, options)
  const revised = applyTravelRouteRepairs(original, check)
  assert.deepEqual(revised[0].stops, ['Old Tower', 'Museum', 'Upper Gardens'])
  assert.match(revised[0].afternoon, /Museum/)
  assert.match(revised[0].evening, /Upper Gardens/)
  assert.equal(day.afternoon, 'Visit Upper Gardens.')
  const checkedAgain = buildTravelRoute(revised, stops, options)
  assert.equal(checkedAgain.days[0].revised, true)
  assert.equal(checkedAgain.days[0].legs[0].to, 'Museum')
  assert.strictEqual(applyTravelRouteRepairs(revised, checkedAgain), revised)
})

test('preserves scheduled, requested and ambiguous visit orders', () => {
  const pinned = [{ ...day, afternoon: 'Visit Upper Gardens at 14:30.' }]
  assert.strictEqual(applyTravelRouteRepairs(pinned, buildTravelRoute(pinned, stops)), pinned)
  assert.equal(buildTravelRoute([day], stops, { freePrompt: 'See Upper Gardens before Museum.' }).days[0].canApply, false)
  assert.equal(buildTravelRoute([{ ...day, evening: 'Upper Gardens and Museum' }], stops).days[0].canApply, false)
  assert.equal(buildTravelRoute([day], stops, { language: 'zh-CN' }).days[0].canApply, false)
  assert.equal(buildTravelRoute([{ ...day, evening: 'Dinner at Museum.' }], stops).days[0].canApply, false)
  const detailed = [{ ...day, evening: 'Explore the sculpture collection at Museum.' }]
  assert.equal(applyTravelRouteRepairs(detailed, buildTravelRoute(detailed, stops))[0].afternoon, detailed[0].evening)
})

test('unknown places, missing coordinates and missing days never generate fictitious transfers', () => {
  const broken = [...stops, { name: 'Null Island', lat: '', lng: false }]
  const route = buildTravelRoute([{ stops: ['Old Tower', 'Unknown Place', 'Museum'] },
    { stops: ['Null Island'] }, {}, { stops: ['Old Tower'] }], broken, { transport: 'public' })
  assert.equal(route.days[0].legs.length, 2)
  assert.ok(route.days[0].legs.every(leg => leg.status === 'unverified' && leg.estimatedMinutes === null && !leg.directionsUrl))
  assert.equal(route.days[1].arrivalLeg.to, 'Null Island')
  assert.equal(route.days[1].arrivalLeg.distanceKm, null)
  assert.equal(route.days[3].arrivalLeg, null)
  assert.equal(createTravelLeg(stops[0], stops[1], 'public').estimatedMinutes, null)
})

test('handles the antimeridian and keeps Mapbox route estimates distinct from straight-line evidence', async () => {
  const leg = createTravelLeg({ name: 'West', lat: 0, lng: 179.9 }, { name: 'East', lat: 0, lng: -179.9 }, 'driving')
  assert.equal(leg.distanceKm, 22.2)
  const fetchImpl = async url => {
    assert.match(String(url), /mapbox\/driving\/179\.9,0;-179\.9,0/)
    return { ok: true, json: async () => ({ code: 'Ok', routes: [{ distance: 30490, duration: 2411 }] }) }
  }
  const lookup = await lookupTravelLeg(leg, { token: 'test', signal: {}, fetchImpl })
  assert.equal(lookup.status, 'routed')
  assert.equal(lookup.distanceType, 'route')
  assert.equal(lookup.distanceKm, 30.5)
  assert.equal(lookup.estimatedMinutes, 41)
  assert.equal(leg.status, 'estimated')
})

test('no route, timeout and missing credentials are surfaced without inventing a route', async () => {
  const leg = createTravelLeg(stops[0], stops[1], 'walking')
  assert.strictEqual(await lookupTravelLeg(leg, {}), leg)
  const noRoute = await lookupTravelLeg(leg, { token: 'test', signal: {}, fetchImpl: async () => ({ ok: true, json: async () => ({ code: 'NoRoute' }) }) })
  assert.equal(noRoute.status, 'no-route')
  assert.equal(noRoute.estimatedMinutes, null)
  const unreadable = await lookupTravelLeg(leg, { token: 'test', signal: {}, fetchImpl: async () => { throw new Error('offline') } })
  assert.equal(unreadable.status, 'unavailable')
  assert.equal(unreadable.distanceType, 'straight-line')
})
