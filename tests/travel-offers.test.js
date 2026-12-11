import { test } from 'node:test'
import assert from 'node:assert/strict'
import process from 'node:process'
import handler from '../api/travel-offers.js'

const flight = { kind: 'flights', origin: 'KUL', destination: 'SIN', start: '2099-01-10', adults: 2 }
const stay = { kind: 'stays', start: '2099-01-10', end: '2099-01-13', latitude: 3.15, longitude: 101.71, adults: 1 }
const headers = { authorization: 'Bearer traveller-fixture' }

// Every outgoing request must match the queued replies. These tests never use a network.
function setup(t, responses = []) {
  const env = {
    DUFFEL_ACCESS_TOKEN: 'duffel_test_fixture',
    VITE_SUPABASE_URL: 'https://project.example',
    VITE_SUPABASE_ANON_KEY: 'anon-fixture',
  }
  for (const [key, value] of Object.entries(env)) {
    const previous = process.env[key]
    process.env[key] = value
    t.after(() => {
      if (previous === undefined) delete process.env[key]
      else process.env[key] = previous
    })
  }
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options })
    assert.ok(responses.length, 'unexpected outbound call')
    const response = responses.shift()
    if (response instanceof Error) throw response
    const [status, data] = response
    return { ok: status >= 200 && status < 300, status, json: async () => data }
  })
  return calls
}

async function submit(body, options = {}) {
  const response = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value },
    status(code) { this.code = code; return this },
    json(value) { this.body = value; return this },
  }
  await handler({ method: 'POST', headers, body, ...options }, response)
  return response
}

test('authentication, valid input and configuration precede all outgoing calls', async (t) => {
  const calls = setup(t)
  assert.equal((await submit(flight, { method: 'DELETE' })).code, 405)
  assert.equal((await submit({ ...flight, source: 'duffel' }, { headers: {} })).code, 401)
  for (const invalid of [
    'invalid JSON', { ...flight, origin: flight.destination }, { ...flight, start: '2099-02-30' },
    { ...flight, adults: 0 }, { ...stay, latitude: 95 }, { ...stay, end: stay.start },
  ]) {
    assert.equal((await submit(invalid)).code, 400)
  }
  delete process.env.DUFFEL_ACCESS_TOKEN
  assert.equal((await submit({ ...flight, source: 'duffel' })).code, 503)
  assert.deepEqual(calls, [])
})

test('guest flights and stays return real provider searches without contacting paid APIs', async (t) => {
  const calls = setup(t)
  const response = await submit(flight, { headers: {} })
  assert.equal(response.code, 200)
  assert.deepEqual(response.body, { mode: 'external', provider: 'KAYAK',
    url: 'https://www.kayak.com/flights/KUL-SIN/2099-01-10/2adults' })
  const hotel = await submit({ ...stay, placeName: 'KL Tower, Kuala Lumpur, Malaysia', source: 'external' })
  const url = new URL(hotel.body.url)
  assert.equal(hotel.body.mode, 'external')
  assert.equal(url.origin + url.pathname, 'https://www.booking.com/searchresults.html')
  assert.equal(url.searchParams.get('ss'), 'KL Tower, Kuala Lumpur, Malaysia')
  assert.equal(url.searchParams.get('latitude'), String(stay.latitude))
  assert.equal(url.searchParams.get('longitude'), String(stay.longitude))
  assert.equal(url.searchParams.get('checkin'), stay.start)
  assert.equal(url.searchParams.get('checkout'), stay.end)
  assert.equal(url.searchParams.get('group_adults'), String(stay.adults))
  assert.equal(url.searchParams.get('no_rooms'), '1')
  assert.deepEqual(calls, [])
})

test('capabilities reflect each configured product, missing credentials still allow a handoff', async (t) => {
  const calls = setup(t)
  const settings = await submit(null, { method: 'GET', headers: {} })
  assert.deepEqual(settings.body.onsite, { flights: 'test', stays: 'test' })
  const previous = process.env.DUFFEL_STAYS_ENABLED
  t.after(() => {
    if (previous === undefined) delete process.env.DUFFEL_STAYS_ENABLED
    else process.env.DUFFEL_STAYS_ENABLED = previous
  })
  process.env.DUFFEL_STAYS_ENABLED = 'false'
  process.env.DUFFEL_ACCESS_TOKEN = 'duffel_live_fixture'
  assert.deepEqual((await submit(null, { method: 'GET' })).body.onsite, { flights: 'live', stays: null })
  assert.equal((await submit({ ...stay, source: 'duffel' })).code, 503)
  delete process.env.DUFFEL_ACCESS_TOKEN
  assert.deepEqual((await submit(null, { method: 'GET' })).body.onsite, { flights: null, stays: null })
  assert.equal((await submit(flight)).body.provider, 'KAYAK')
  assert.deepEqual(calls, [])
})

test('quota denials, invalid sessions and malformed quota responses fail before Duffel', async (t) => {
  const calls = setup(t, [[200, false], [401, {}], [404, {}], [200, {}], new Error('timeout')])
  for (const status of [429, 401, 503, 503, 503]) {
    assert.equal((await submit(flight)).code, status)
  }
  assert.equal(calls.length, 5)
  for (const { url, options } of calls) {
    assert.equal(url, 'https://project.example/rest/v1/rpc/consume_offer_search')
    assert.equal(options.headers.Authorization, headers.authorization)
  }
})

test('one-way search uses Duffel offer requests and returns only priced display fields', async (t) => {
  const flightOffer = {
    id: 'off_1', owner: { name: 'Example Air' }, total_amount: '140.50', total_currency: 'MYR',
    expires_at: '2099-01-01T12:30:00Z',
    slices: [{ segments: [{ origin: { iata_code: 'KUL' }, destination: { iata_code: 'SIN' },
      departing_at: '2099-01-10T11:00:00', arriving_at: '2099-01-10T12:20:00',
      operating_carrier: { name: 'Example Operating Air' } }] }],
  }
  const calls = setup(t, [[200, true], [201, { data: {
    offers: [flightOffer, { ...flightOffer, total_amount: null }], client_key: 'not-for-client',
  } }]])
  const response = await submit(flight)
  assert.equal(response.code, 200)
  assert.match(response.headers['Cache-Control'], /no-store/)
  assert.equal(response.body.mode, 'test')
  assert.equal(response.body.offers.length, 1)
  const [offer] = response.body.offers
  assert.equal(offer.amount, '140.50')
  assert.equal(offer.currency, 'MYR')
  assert.equal(offer.expires, flightOffer.expires_at)
  assert.equal(offer.segments[0].operator, 'Example Operating Air')
  assert.ok(!JSON.stringify(response.body).includes('not-for-client'))
  const provider = calls[1]
  const endpoint = new URL(provider.url)
  assert.equal(endpoint.origin + endpoint.pathname, 'https://api.duffel.com/air/offer_requests')
  assert.equal(endpoint.searchParams.get('return_offers'), 'true')
  assert.equal(provider.options.headers.Authorization, 'Bearer duffel_test_fixture')
  assert.equal(provider.options.headers['Duffel-Version'], 'v2')
  const { data } = JSON.parse(provider.options.body)
  assert.deepEqual(data.passengers, [{ type: 'adult' }, { type: 'adult' }])
  assert.deepEqual(data.slices, [{ origin: 'KUL', destination: 'SIN', departure_date: flight.start }])
})

test('stays search requests the specified area and returns the whole-stay total', async (t) => {
  const calls = setup(t, [[200, true], [200, { data: { results: [{
    id: 'srr_1', accommodation: { name: 'Example Inn' },
    cheapest_rate_base_amount: '199.00', cheapest_rate_total_amount: '230.00', cheapest_rate_currency: 'USD',
  }] } }]])
  const response = await submit(stay)
  assert.equal(response.code, 200)
  assert.equal(calls[1].url, 'https://api.duffel.com/stays/search')
  const { data } = JSON.parse(calls[1].options.body)
  assert.equal(data.check_in_date, stay.start)
  assert.equal(data.check_out_date, stay.end)
  assert.equal(data.rooms, 1)
  assert.deepEqual(data.guests, [{ type: 'adult' }])
  assert.deepEqual(data.location, { radius: 5, geographic_coordinates: {
    latitude: stay.latitude, longitude: stay.longitude,
  } })
  assert.deepEqual(response.body.offers.map(({ title, currency, amount }) => ({ title, currency, amount })),
    [{ title: 'Example Inn', currency: 'USD', amount: '230.00' }])
})

test('availability errors and timeouts are distinct from a successful empty search', async (t) => {
  const calls = setup(t, [
    [200, true], [422, {}], [200, true], [503, {}],
    [200, true], new Error('timeout'), [200, true], [200, { data: {} }],
    [200, true], [200, { data: { offers: [] } }],
  ])
  for (const code of [400, 502, 503, 502]) assert.equal((await submit(flight)).code, code)
  const response = await submit(flight)
  assert.equal(response.code, 200)
  assert.deepEqual(response.body.offers, [])
  assert.equal(calls.length, 10)
})
