import { externalSearch, validSearch } from '../src/utils/offerSearch.js'

const FLIGHTS = 'https://api.duffel.com/air/offer_requests?return_offers=true&supplier_timeout=7000'
const STAYS = 'https://api.duffel.com/stays/search'

function requestFor(input) {
  const guests = Array.from({ length: input.adults }, () => ({ type: 'adult' }))
  if (input.kind === 'flights') {
    return {
      url: FLIGHTS,
      data: { slices: [{ origin: input.origin, destination: input.destination, departure_date: input.start }],
        passengers: guests, cabin_class: 'economy', max_connections: 1 },
    }
  }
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
  const token = process.env.DUFFEL_ACCESS_TOKEN?.trim()
  const supabase = process.env.VITE_SUPABASE_URL?.trim().replace(/\/$/, '')
  const anon = process.env.VITE_SUPABASE_ANON_KEY?.trim()
  const configured = Boolean(token && supabase && anon)
  const mode = token?.startsWith('duffel_live_') ? 'live' : 'test'
  const onsite = {
    flights: configured && process.env.DUFFEL_FLIGHTS_ENABLED?.trim() !== 'false' ? mode : null,
    stays: configured && process.env.DUFFEL_STAYS_ENABLED?.trim() !== 'false' ? mode : null,
  }
  if (req.method === 'GET') return res.status(200).json({ onsite })
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'method' })
  }
  let input
  try { input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body }
  catch { return res.status(400).json({ error: 'invalid' }) }
  if (!validSearch(input)) return res.status(400).json({ error: 'invalid' })

  const authorization = req.headers.authorization
  if (input.source === 'external' || (input.source !== 'duffel' && (!authorization || !onsite[input.kind]))) {
    return res.status(200).json({ mode: 'external', ...externalSearch(input) })
  }
  if (typeof authorization !== 'string' || !/^Bearer [^\s]+$/i.test(authorization)) {
    return res.status(401).json({ error: 'auth' })
  }
  if (!onsite[input.kind]) return res.status(503).json({ error: 'disabled' })
  const search = requestFor(input)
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
      mode: data.live_mode === false ? 'test' : mode,
      checked: new Date().toISOString(),
      offers: rows.map((row) => resultFor(row, flights)).filter(Boolean).slice(0, 12),
    })
  } catch {
    return res.status(503).json({ error: 'unavailable' })
  }
}
