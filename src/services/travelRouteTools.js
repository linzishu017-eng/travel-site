// Check the geography of the itinerary against the destination's attraction catalog.
const TIME_SLOTS = ['morning', 'afternoon', 'evening']
const DAY_MS = 86_400_000
const MAP_PROFILES = { walking: 'walking', driving: 'driving', public: 'transit' }

function key(value) {
  return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

function coordinate(value, limit) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : null
}

function makeStop(item) {
  const latitude = coordinate(item.latitude ?? item.lat, 90)
  const longitude = coordinate(item.longitude ?? item.lng ?? item.lon, 180)
  return {
    name: item.name.trim(),
    latitude, longitude,
    city: typeof item.city === 'string' ? item.city.trim() : '',
    region: String(item.region?.name ?? item.regionName ?? (typeof item.region === 'string' ? item.region : '')).trim(),
    source: 'Destination attraction catalog',
    mapUrl: latitude !== null && longitude !== null
      ? 'https://www.openstreetmap.org/?mlat=' + latitude + '&mlon=' + longitude + '#map=15/' + latitude + '/' + longitude : null,
  }
}

function hasCoordinates(stop) {
  return Number.isFinite(stop.latitude) && Number.isFinite(stop.longitude)
}

function distance(a, b) {
  const rad = Math.PI / 180
  const dLat = (b.latitude - a.latitude) * rad
  const dLon = (b.longitude - a.longitude) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLon / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))))
}

export function createTravelLeg(from, to, transport = 'mixed') {
  const a = makeStop(from)
  const b = makeStop(to)
  const leg = {
    from: a.name, to: b.name, fromCoordinates: null, toCoordinates: null,
    distanceKm: null, estimatedMinutes: null, distanceType: null, status: 'unverified',
    directionsUrl: null, lookupProfile: null, source: null, sourceUrl: null,
    message: 'Coordinates are missing for one or both stops. Check the transfer separately.',
  }
  if (!hasCoordinates(a) || !hasCoordinates(b)) return leg

  leg.fromCoordinates = [a.longitude, a.latitude]
  leg.toCoordinates = [b.longitude, b.latitude]
  const km = distance(a, b)
  leg.distanceKm = Math.round(km * 10) / 10
  leg.distanceType = 'straight-line'
  leg.source = 'Great-circle distance between catalog coordinates'
  const origin = encodeURIComponent([a.latitude, a.longitude].join(','))
  const destination = encodeURIComponent([b.latitude, b.longitude].join(','))
  const mode = Object.hasOwn(MAP_PROFILES, transport) ? '&travelmode=' + MAP_PROFILES[transport] : ''
  leg.directionsUrl = 'https://www.google.com/maps/dir/?api=1&origin=' + origin + '&destination=' + destination + mode

  if (transport === 'walking' || transport === 'driving') {
    leg.lookupProfile = transport
    const kph = transport === 'walking' ? 4.5 : 40
    leg.estimatedMinutes = Math.ceil(km / kph * 60)
    leg.status = 'estimated'
    leg.message = 'Straight-line estimate at ' + kph + ' km/h. The actual route and travel time may differ.'
  } else {
    leg.message = 'Straight-line distance only. Check the available connection and departure time.'
  }
  return leg
}

// A provider route is evidence of a mapped connection. Its duration is still an estimate.
export async function lookupTravelLeg(leg, { token, signal, fetchImpl = globalThis.fetch } = {}) {
  const profile = leg?.lookupProfile
  if (!['driving', 'walking'].includes(profile) || !token || !leg.fromCoordinates || !leg.toCoordinates) return leg
  const path = [leg.fromCoordinates, leg.toCoordinates].map(pair => pair.join(',')).join(';')
  const url = 'https://api.mapbox.com/directions/v5/mapbox/' + profile + '/' + path +
    '?overview=false&access_token=' + encodeURIComponent(token)
  const unavailable = { ...leg, status: 'unavailable', message: 'Route lookup unavailable. Only the straight-line distance has been checked.' }
  try {
    const response = await fetchImpl(url, { signal: signal ?? AbortSignal.timeout(6000) })
    if (!response.ok) return unavailable
    const data = await response.json()
    if (data.code === 'NoRoute' || data.code === 'NoSegment') {
      return { ...leg, status: 'no-route', estimatedMinutes: null, source: 'Mapbox Directions',
        message: 'Mapbox returned no route for this mode. Check another mode or revise the stops.' }
    }
    const route = data.routes?.[0]
    if (data.code !== 'Ok' || !Number.isFinite(route?.distance) || route.distance < 0 ||
        !Number.isFinite(route.duration) || route.duration < 0) return unavailable
    return { ...leg, distanceKm: Math.round(route.distance / 100) / 10,
      distanceType: 'route', estimatedMinutes: Math.ceil(route.duration / 60), status: 'routed',
      source: 'Mapbox Directions', sourceUrl: 'https://docs.mapbox.com/api/navigation/directions/', message: 'Mapped ' + profile + ' route. Duration is a Mapbox estimate.' }
  } catch (error) {
    if (signal?.aborted) throw error
    return unavailable
  }
}

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return null
  const time = Date.parse(value + 'T00:00:00Z')
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time : null
}

function mentions(text, catalog) {
  const normalized = ' ' + key(text) + ' '
  const hits = []
  for (const entry of catalog) {
    const index = normalized.indexOf(' ' + entry.key + ' ')
    if (index !== -1) hits.push({ stop: entry.stop, index, end: index + entry.key.length })
  }
  hits.sort((a, b) => a.index - b.index || b.end - a.end)
  let end = -1
  return hits.filter(hit => {
    if (hit.index <= end) return false
    end = hit.end
    return true
  }).map(hit => hit.stop)
}

function orderedStops(day, catalog, byName) {
  const slots = TIME_SLOTS.map(slot => mentions(day[slot], catalog))
  const explicit = Array.isArray(day.stops) ? day.stops : []
  const names = explicit.map(s => typeof s === 'string' ? s : s?.name).filter(s => typeof s === 'string' && s.trim())
  const stops = names.length ? names.map(name => byName.get(key(name)) ?? {
    ...makeStop({ name }), source: null,
  }) : slots.flat()
  // A single stop often recurs across adjacent slots as the day's base.
  return { slots, stops: stops.filter((s, i) => i === 0 || key(s.name) !== key(stops[i - 1].name)) }
}

function pathLength(stops) {
  let sum = 0
  for (let i = 1; i < stops.length; i++) sum += distance(stops[i - 1], stops[i])
  return sum
}

// One bounded pass through possible swaps. Keep the first stop and the day intact.
function shorterOrder(stops, nextStop) {
  if (stops.length < 3 || stops.length > 8 || !stops.every(hasCoordinates)) return null
  const end = nextStop && hasCoordinates(nextStop) ? [nextStop] : []
  const score = order => pathLength([...order, ...end])
  const originalLength = score(stops)
  let best = stops
  let bestLength = originalLength
  for (let i = 1; i < stops.length - 1; i++) {
    for (let j = i + 1; j < stops.length; j++) {
      const candidate = stops.slice()
      candidate[i] = stops[j]
      candidate[j] = stops[i]
      const length = score(candidate)
      if (length < bestLength) {
        best = candidate
        bestLength = length
      }
    }
  }
  return originalLength - bestLength >= Math.max(2, originalLength * 0.2) ? best : null
}

function transferWarning(a, b, leg, mode) {
  if (leg.distanceKm === null) return leg.message
  if (mode === 'walking' && leg.distanceKm > 10)
    return leg.from + ' → ' + leg.to + ' exceeds 10 km even in a straight line. Consider a different transfer.'
  if (a.city && b.city && key(a.city) !== key(b.city))
    return 'This leg crosses from ' + a.city + ' to ' + b.city + '. Allow time for an intercity connection.'
  if (leg.distanceKm > 120 || (a.region && b.region && key(a.region) !== key(b.region) && leg.distanceKm > 35))
    return leg.from + ' → ' + leg.to + ' may need a separate transfer. Check connections before booking.'
  return null
}

const FIXED_TIME = /\b(?:\d{1,2}[:.]\d{2}|[0-9]{1,2}\s?(?:am|pm)|reservation|reserved|timed|appointment|booked|sunrise|sunset|opens?|clos(?:e[sd]?|ing)|night market|last entry)\b/i

export function buildTravelRoute(itinerary, attractions, options = {}) {
  const days = Array.isArray(itinerary) ? itinerary : []
  const rows = Array.isArray(attractions) ? attractions : []
  const byName = new Map()
  for (const row of rows) {
    if (typeof row?.name !== 'string' || !key(row.name)) continue
    const id = key(row.name)
    const stop = makeStop(row)
    if (!byName.has(id) || (!hasCoordinates(byName.get(id)) && hasCoordinates(stop))) byName.set(id, stop)
  }
  const catalog = [...byName].map(([id, stop]) => ({ key: id, stop }))
  const extracted = days.map(day => orderedStops(day ?? {}, catalog, byName))
  const start = parseDate(options.startDate)
  const transport = options.transport ?? 'mixed'
  const routeDays = days.map((rawDay, i) => {
    const day = rawDay ?? {}
    const { stops, slots } = extracted[i]
    const warnings = []
    const legs = []
    const addLeg = (from, to) => {
      const leg = createTravelLeg(from, to, transport)
      const warning = transferWarning(from, to, leg, transport)
      if (warning && !warnings.includes(warning)) warnings.push(warning)
      return leg
    }
    const previous = extracted[i-1]?.stops.at(-1)
    const arrivalLeg = previous && stops.length && key(previous.name) !== key(stops[0].name)
      ? addLeg(previous, stops[0]) : null
    for (let j = 1; j < stops.length; j++) legs.push(addLeg(stops[j-1], stops[j]))
    if (!stops.length) warnings.push('No catalog stops could be identified for this day.')
    else if (stops.some(s => !hasCoordinates(s))) warnings.push('Some stops have no catalog coordinates.')
    if (i === 0 && options.startDate && start === null) warnings.push('The supplied start date is invalid.')
    const suggestedStops = shorterOrder(stops, extracted[i+1]?.stops[0])
    const slotOrder = slots.map(matches => matches[0]?.name)
    const canApply = !!suggestedStops && !day.routeRevision && stops.length === TIME_SLOTS.length &&
      (!options.language || /^en(?:-|$)/i.test(options.language)) &&
      slots.every(matches => matches.length === 1) && slotOrder.every((name, j) => name === stops[j].name) &&
      new Set(slotOrder).size === slotOrder.length &&
      ![options.avoid, options.restrictions, options.freePrompt].some(s => typeof s === 'string' && s.trim()) &&
      !FIXED_TIME.test([day.title, ...TIME_SLOTS.map(s => day[s]), day.tips, day.transport].join(' ')) &&
      !TIME_SLOTS.some(slot => /\b(?:morning|afternoon|evening|breakfast|lunch|dinner|after dark)\b/i.test(day[slot]))
    const date = start === null ? null : new Date(start + i * DAY_MS).toISOString().split('T')[0]
    return { dayNumber: i + 1, date, stops, arrivalLeg, legs, warnings, suggestedStops,
      canApply, revised: Boolean(day.routeRevision) }
  })
  return { days: routeDays, source: 'Destination attraction catalog',
    note: 'Only identified stops are checked. Straight-line distances do not verify roads, terrain, services or schedules.' }
}

export function applyTravelRouteRepairs(itinerary, route) {
  if (!Array.isArray(itinerary) || !route?.days?.some(d => d.canApply)) return itinerary
  return itinerary.map((day, i) => {
    const check = route.days[i]
    if (!check?.canApply) return day
    const names = check.suggestedStops.map(stop => stop.name)
    const next = { ...day, stops: names, routeRevision: 'Stops reordered to reduce geographic backtracking.' }
    const activities = new Map(check.stops.map((stop, index) => [stop.name, day[TIME_SLOTS[index]]]))
    for (let j = 0; j < TIME_SLOTS.length; j++) next[TIME_SLOTS[j]] = activities.get(names[j])
    next.transport = 'Suggested stop order: ' + names.join(' → ') + '. Check connections and opening hours.'
    return next
  })
}
