import { hasSupabase, supabase } from '../config/supabase'
import { mapboxConfig } from '../config/mapbox'
import { getAttractionsByCountry } from '../data/curatedAttractions'
import { getCountryBestTime } from '../data/countryBestTime'
import { getCountryByIso2 } from '../data/countriesDataset'
import { deduplicateAttractions } from '../utils/attractionDeduplication'
import { lookupForecastCity, tripForecast, rankAttractions, nearbyPair } from './plannerLookup'
import { createTravelLeg, lookupTravelLeg } from './travelRouteTools'

function localData(country) {
  const attractions = getAttractionsByCountry(country?.slug).map(a => ({
    ...a, id: a.slug, region: a.regionName, hotelCount: 0, hasBestTime: false, source: 'Travel-Site catalogue',
  }))
  const regions = [...new Set(attractions.map(a => a.region).filter(Boolean))].map(name => ({ name }))
  return { country, attractions, regions, hotels: [], bestTime: getCountryBestTime(country?.slug),
    warnings: [], error: null }
}

function numeric(value, limit) {
  if (value == null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : null
}

export async function fetchPlannerDataForCountry(country) {
  const local = localData(country)
  if (!country?.slug || !hasSupabase()) return local
  try {
    const signal = AbortSignal.timeout(4500)
    const { data: row, error } = await supabase.from('countries')
      .select('id, name, slug, code').eq('slug', country.slug).abortSignal(signal).maybeSingle()
    if (error) throw error
    if (!row) return local
    const [regions, places] = await Promise.all([
      supabase.from('regions').select('id, name, slug').eq('country_id', row.id).order('name').abortSignal(signal),
      supabase.from('attractions').select('id, name, slug, description, latitude, longitude, regions(name), hotels(id,name,location,price_range,rating), best_time_data(id)')
        .eq('country_id', row.id).order('name').abortSignal(signal),
    ])
    const catalogue = new Map(local.attractions.map(a => [a.slug, a]))
    const hotels = []
    const databaseRows = (places.data ?? []).map(a => {
      const curated = catalogue.get(a.slug)
      catalogue.delete(a.slug)
      for (const hotel of a.hotels ?? []) hotels.push({
        id: hotel.id, attractionId: a.id, name: hotel.name, area: hotel.location ?? '',
        priceRange: hotel.price_range ?? '', rating: hotel.rating ?? null,
      })
      return { ...curated, id: a.id, name: a.name, slug: a.slug, region: a.regions?.name || curated?.region || '',
        latitude: numeric(a.latitude,90) ?? curated?.latitude, longitude: numeric(a.longitude,180) ?? curated?.longitude,
        description: a.description || curated?.description || '', hotelCount: a.hotels?.length ?? 0,
        hasBestTime: Boolean(a.best_time_data?.length), source: 'Travel-Site destination database' }
    })
    const byRegion = new Map([...local.regions, ...(regions.data ?? [])].map(r => [r.name,r]))
    return { ...local, country: { ...country, ...row }, regions: [...byRegion.values()], hotels,
      attractions: deduplicateAttractions([...databaseRows, ...catalogue.values()]),
      warnings: [regions.error, places.error].filter(Boolean).map(e => e.message) }
  } catch (err) {
    return { ...local, warnings: [err.message || 'Destination database unavailable'] }
  }
}

// External lookups are independent. A provider outage still leaves a usable catalogue itinerary.
export async function prepareTripContext(form, matchedCountry, existing) {
  const city = matchedCountry ? null : await lookupForecastCity(form.destination)
  const country = matchedCountry ?? (city ? getCountryByIso2(city.country_code) : null)
  const data = country?.slug && existing?.country?.slug === country.slug
    ? existing : await fetchPlannerDataForCountry(country)
  const attractions = rankAttractions(data.attractions, form, city)
  const anchor = city ?? attractions.find(a => Number.isFinite(a.latitude) && Number.isFinite(a.longitude))
  const pair = nearbyPair(attractions)
  async function transportPreview() {
    if (!pair || !['driving','walking'].includes(form.transport)) return { status: 'unverified', mode: form.transport }
    const leg = createTravelLeg(pair[0], pair[1], form.transport)
    if (!mapboxConfig.token) return { status: 'unavailable', from: leg.from, to: leg.to, mode: form.transport }
    try {
      const looked = await lookupTravelLeg(leg, { token: mapboxConfig.token, signal: AbortSignal.timeout(4500) })
      return { status: looked.status, from: leg.from, to: leg.to, mode: form.transport,
        distanceKm: looked.status === 'routed' ? looked.distanceKm : null,
        durationMinutes: looked.status === 'routed' ? looked.estimatedMinutes : null, source: 'Mapbox Directions' }
    } catch { return { status: 'unavailable', mode: form.transport } }
  }
  const [weather, transport] = await Promise.all([tripForecast(anchor, form.startDate, Number(form.days)), transportPreview()])
  return { ...data, attractions, evidence: { weather, transport,
    season: data.bestTime ? { months: data.bestTime.months, summary: data.bestTime.summary } : null,
    attractionsSource: [...new Set(attractions.map(a => a.source).filter(Boolean))].join(' + ') } }
}
