import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rankAttractions, nearbyPair, tripForecast, lookupForecastCity } from '../src/services/plannerLookup.js'

const tokyo = { name: 'Tokyo', latitude: 35.68, longitude: 139.76, admin1: 'Tokyo' }
const museum = { ...tokyo, name: 'Tokyo Museum', category: 'Museum', region: 'Tokyo' }
const market = { ...tokyo, name: 'City market', longitude: 139.74, category: 'Food', region: 'Tokyo' }
const kyoto = { name: 'Kyoto Museum', latitude:35, longitude:135.77, region:'Kyoto', category:'Museum' }
const now = Date.UTC(2026,11,10)

test('interest ranking distinguishes a city trip from a country trip', () => {
  assert.deepEqual(rankAttractions([kyoto,museum,market],{ interests:['food'] },tokyo),[market,museum])
  assert.deepEqual(rankAttractions([market,museum,kyoto],{ interests:['museums'],startingCity:'Kyoto' },null),[kyoto,museum,market])
  assert.deepEqual(nearbyPair([market,kyoto,museum]),[market,museum])
  assert.equal(nearbyPair([market,kyoto]),null)
})

test('forecast shows only the requested destination dates and treats missing rain as unknown', async t => {
  t.mock.method(globalThis,'fetch',async (url) => {
    assert.equal(new URL(url).searchParams.get('timezone'),'auto')
    return {ok:true,json:async () => ({ daily: { time:['2026-12-10','2026-12-11','2026-12-12'],
      temperature_2m_min:[22,20,null],temperature_2m_max:[27,28,28], precipitation_probability_max:[20,null,0] } }) }
  })
  const weather = await tripForecast(tokyo,'2026-12-11',2,now)
  assert.equal(weather.status,'partial')
  assert.deepEqual(weather.days,[{date:'2026-12-11',minC:20,maxC:28,rainPct:null}])
  assert.equal((await tripForecast(tokyo,'2026-12-12',1,now)).status,'unavailable')
  assert.equal((await tripForecast(tokyo,'2026-12-20',1,now)).status,'out-of-range')
})

test('undated, distant, invalid and offline trips have explicit forecast states', async t => {
  const request = t.mock.method(globalThis,'fetch',async () => { throw new Error('offline') })
  assert.equal((await tripForecast(tokyo,'',1,now)).status,'no-date')
  assert.equal((await tripForecast(tokyo,'2027-08-01',1,now)).status,'out-of-range')
  assert.equal((await tripForecast(tokyo,'2026-02-30',1,now)).status,'invalid-date')
  assert.equal((await tripForecast(null,'2026-12-10',1,now)).status,'no-location')
  assert.equal(request.mock.callCount(),0)
  assert.equal((await tripForecast(tokyo,'2026-12-10',1,now)).status,'unavailable')
})

test('city lookup avoids selecting a different town with the same name',async t => {
  const candidate = { name:'Springfield', latitude:35,longitude:-90,feature_code:'PPL' }
  t.mock.method(globalThis,'fetch',async () => ({ok:true,json:async () => ({
    results:[candidate,{...candidate,latitude:37}],
  })}))
  assert.equal(await lookupForecastCity('Springfield'),null)
})
