/* global process */
const FLIGHTS = 'https://api.duffel.com/air/offer_requests?return_offers=true&supplier_timeout=7000'
const STAYS = 'https://api.duffel.com/stays/search'

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function requestFor(input) {
  if (!input || !Number.isInteger(input.adults) || input.adults < 1 || input.adults > 4 ||
      !validDate(input.start) || input.start < new Date().toISOString().slice(0, 10)) return null
  const guests = Array.from({ length: input.adults }, () => ({ type: 'adult' }))
  if (input.kind === 'flights') {
    if (typeof input.origin !== 'string' || typeof input.destination !== 'string' ||
        !/^[A-Z]{3}$/.test(input.origin) || !/^[A-Z]{3}$/.test(input.destination) ||
        input.origin === input.destination) return null
    return {
      url: FLIGHTS,
      data: { slices: [{ origin: input.origin, destination: input.destination, departure_date: input.start }],
        passengers: guests, cabin_class: 'economy', max_connections: 1 },
    }
  }
  if (input.kind !== 'stays' || !validDate(input.end) || input.end <= input.start ||
      Date.parse(input.end) - Date.parse(input.start) > 28 * 86400000 ||
      !Number.isFinite(input.latitude) || Math.abs(input.latitude) > 90 ||
      !Number.isFinite(input.longitude) || Math.abs(input.longitude) > 180) return null
  return { url: STAYS, data: { check_in_date: input.start, check_out_date: input.end,
    guests, rooms: 1, accommodation_type_includes: ['hotel'], location: { radius: 5,
      geographic_coordinates: { latitude: input.latitude, longitude: input.longitude } } } }
}

function resultFor(offer, flights) {
  if (!offer || typeof offer !== 'object') return null
  const amount = flights ? offer.total_amount : offer.cheapest_rate_total_amount
  const currency = flights ? offer.total_currency : offer.cheapest_rate_currency
  if (typeof amount !== 'string' || !/^\d+(\.\d+)?$/.test(amount) || !/^[A-Z]{3}$/.test(currency)) return null
  const segments = flights ? offer.slices?.[0]?.segments : null
  const title = flights ? offer.owner?.name : offer.accommodation?.name
  if (!title || !offer.id || (flights && !segments?.length)) return null
  return {
    id: offer.id, title, amount, currency, expires: offer.expires_at || null,
    segments: segments?.map((leg) => ({
      origin: leg.origin?.iata_code, destination: leg.destination?.iata_code,
      depart: leg.departing_at, arrive: leg.arriving_at, operator: leg.operating_carrier?.name,
    })) ?? [],
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'method' })
  }
  const authorization = req.headers.authorization
  if (typeof authorization !== 'string' || !/^Bearer [^\s]+$/i.test(authorization)) {
    return res.status(401).json({ error: 'auth' })
  }
  let input
  try { input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body }
  catch { return res.status(400).json({ error: 'invalid' }) }
  const search = requestFor(input)
  if (!search) return res.status(400).json({ error: 'invalid' })

  const token = process.env.DUFFEL_ACCESS_TOKEN?.trim()
  const supabase = process.env.VITE_SUPABASE_URL?.trim().replace(/\/$/, '')
  const anon = process.env.VITE_SUPABASE_ANON_KEY?.trim()
  if (!token || !supabase || !anon) return res.status(503).json({ error: 'disabled' })
  try {
    const allowance = await fetch(`${supabase}/rest/v1/rpc/consume_offer_search`, {
      method: 'POST', headers: { apikey: anon, Authorization: authorization, 'Content-Type': 'application/json' },
      body: '{}', signal: AbortSignal.timeout(4000),
    })
    if (allowance.status === 401 || allowance.status === 403) return res.status(401).json({ error: 'auth' })
    if (!allowance.ok) return res.status(503).json({ error: 'disabled' })
    const allowed = await allowance.json()
    if (allowed === false) return res.status(429).json({ error: 'limit' })
    if (allowed !== true) return res.status(503).json({ error: 'disabled' })
    const response = await fetch(search.url, {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${token}`, 'Duffel-Version': 'v2',
        'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ data: search.data }),
    })
    if (!response.ok) return res.status(response.status === 422 ? 400 : 502)
      .json({ error: response.status === 422 ? 'invalid' : 'unavailable' })
    const { data } = await response.json()
    const flights = input.kind === 'flights'
    const rows = flights ? data?.offers : data?.results
    if (!Array.isArray(rows)) return res.status(502).json({ error: 'unavailable' })
    return res.status(200).json({
      mode: token.startsWith('duffel_live_') ? 'live' : 'test',
      checked: new Date().toISOString(),
      offers: rows.map((row) => resultFor(row, flights)).filter(Boolean).slice(0, 12),
    })
  } catch {
    return res.status(503).json({ error: 'unavailable' })
  }
}
