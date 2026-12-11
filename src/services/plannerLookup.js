const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const DAY = 86400000

const interests = {
  food: /market|food|culinary/i, culture: /heritage|temple|historic|palace|religio|architecture/i,
  nature: /nature|park|garden|beach|mountain|waterfall|wildlife/i,
  shopping: /shopping|market|bazaar/i, museums: /museum|gallery/i,
  nightlife: /night|entertainment/i, family: /zoo|aquarium|park|science/i,
  adventure: /hike|trek|mountain|trail|climb/i, photography: /viewpoint|landscape|scenic|garden/i,
}

function normalized(value) {
  return String(value ?? '').trim().normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
}

function hasCoordinates(place) {
  return Number.isFinite(place?.latitude) && Math.abs(place.latitude) <= 90 &&
    Number.isFinite(place.longitude) && Math.abs(place.longitude) <= 180
}

function distanceKm(a, b) {
  const rad = n => n * Math.PI / 180
  const h = Math.sin(rad(b.latitude-a.latitude)/2)**2 +
    Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(rad(b.longitude-a.longitude)/2)**2
  return 12742 * Math.asin(Math.sqrt(Math.min(1,h)))
}

export async function lookupForecastCity(query) {
  const name = String(query ?? '').trim()
  if (name.length < 2 || name.length > 100) return null
  try {
    const params = new URLSearchParams({ name, count: '8', language: 'en', format: 'json' })
    const res = await fetch('https://geocoding-api.open-meteo.com/v1/search?' + params, { signal: AbortSignal.timeout(3500) })
    if (!res.ok) return null
    const { results } = await res.json()
    const exact = (results ?? []).filter(p => normalized(p.name) === normalized(name) && hasCoordinates(p) && p.feature_code?.startsWith('PPL'))
    if (!exact.length) return null
    // A capital can share its name with small towns abroad. Ambiguous towns require a more precise destination.
    return exact.length === 1 ? exact[0] : exact.filter(p => p.feature_code === 'PPLC').length === 1
      ? exact.find(p => p.feature_code === 'PPLC') : null
  } catch { return null }
}

export function rankAttractions(places, form, city) {
  const start = normalized(form.startingCity)
  return places.map(a => {
    const region = normalized(a.region)
    const distance = hasCoordinates(a) && hasCoordinates(city) ? distanceKm(a,city) : Infinity
    const text = [a.name, a.category, a.description].join(' ')
    const regionMatches = region && [city?.name,city?.admin1].some(n => normalized(n) === region)
    const matches = (form.interests ?? []).filter(key => interests[key]?.test(text)).length
    return { a, eligible: !city || distance <= 65 || Boolean(regionMatches && distance === Infinity),
      score: matches + (start && region && (start === region || normalized(a.name).includes(start)) ? 5 : 0), distance }
  }).filter(r => r.eligible).sort((a,b) => b.score - a.score || a.distance - b.distance).map(r => r.a)
}

// A sample leg is labelled with both endpoints. It never stands in for the whole trip.
export function nearbyPair(places) {
  const points = places.filter(hasCoordinates)
  if (points.length < 2) return null
  const first = points[0]
  const others = points.slice(1).map(p => ({ p, km: distanceKm(first,p) }))
    .filter(({ km }) => km >= 0.05 && km <= 80).sort((a,b) => a.km-b.km)
  return others.length ? [first,others[0].p] : null
}

export async function tripForecast(place, date, count, now = Date.now()) {
  const info = { location: place?.name ?? '', days: [], source: 'Open-Meteo' }
  if (!date) return { ...info, status: 'no-date' }
  if (!hasCoordinates(place)) return { ...info, status: 'no-location' }
  const start = Date.parse(date + 'T00:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(start) ||
    new Date(start).toISOString().slice(0,10) !== date || !(count >= 1)) return { ...info, status: 'invalid-date' }
  const endDate = new Date(start + (Math.min(30,Math.floor(count))-1)*DAY).toISOString().slice(0,10)
  if (start > now + 17*DAY || Date.parse(endDate+'T00:00:00Z') < now - 2*DAY) return { ...info, status: 'out-of-range' }
  try {
    const params = new URLSearchParams({ latitude: place.latitude, longitude: place.longitude, timezone: 'auto',
      forecast_days: '16', daily: 'temperature_2m_min,temperature_2m_max,precipitation_probability_max' })
    const res = await fetch(FORECAST_URL + '?' + params, { signal: AbortSignal.timeout(4500) })
    if (!res.ok) throw new Error('Forecast unavailable')
    const { daily } = await res.json()
    if (!Array.isArray(daily?.time)) throw new Error('Forecast missing')
    const days = daily.time.flatMap((d,i) => {
      const minC = daily.temperature_2m_min?.[i], maxC = daily.temperature_2m_max?.[i]
      const rain = daily.precipitation_probability_max?.[i]
      return d >= date && d <= endDate && Number.isFinite(minC) && Number.isFinite(maxC)
        ? [{ date: d, minC, maxC, rainPct: Number.isFinite(rain) ? rain : null }] : []
    })
    if (!days.length && daily.time.some(d => d >= date && d <= endDate)) return { ...info, status: 'unavailable' }
    return { ...info, days, status: !days.length ? 'out-of-range' : days.length === count ? 'forecast' : 'partial' }
  } catch { return { ...info, status: 'unavailable' } }
}
