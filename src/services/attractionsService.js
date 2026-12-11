import { hasSupabase, supabase } from '../config/supabase'
import { indonesiaMockData } from '../data/indonesia'

// ─── Mock fallback ────────────────────────────────────────────────────────────

const ALL_MOCK = indonesiaMockData.attractions

// Shape used when returning mock data in listing contexts (Admin, Country page).
function mockToListing(a) {
  return {
    id: a.id,
    slug: a.id,          // mock IDs double as slugs (e.g. "mount-bromo")
    name: a.name,
    countryId: 'indonesia',
    regionId: null,
    region: a.region,
    latitude: a.latitude,
    longitude: a.longitude,
    description: '',
    hasBestTime: Boolean(a.bestTimeToVisit),
  }
}

// Maps a Supabase row to a normalized camelCase attraction object.
// The row should include region and best_time_data via PostgREST joins.
function toAttraction(row) {
  return {
    id: row.id,
    slug: row.slug ?? '',
    name: row.name,
    countryId: row.country_id,
    regionId: row.region_id ?? null,
    region: row.regions?.name ?? '',
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    description: row.description ?? '',
    imageUrl: row.image_url ?? '',
    // best_time_data is a 1-to-1 relation; PostgREST returns it as an array.
    hasBestTime: (row.best_time_data?.length ?? 0) > 0,
  }
}

// ─── Fetch all (Admin) ────────────────────────────────────────────────────────

export async function fetchAttractions() {
  if (!hasSupabase()) return ALL_MOCK.map(mockToListing)

  const { data, error } = await supabase
    .from('attractions')
    .select('*, regions(name), best_time_data(id)')
    .order('name')

  if (error || !data || data.length === 0) return ALL_MOCK.map(mockToListing)

  return data.map(toAttraction)
}

// ─── Fetch by country (Country page) ─────────────────────────────────────────

// Accepts a country slug (e.g. "indonesia"). Resolves it to a UUID via Supabase,
// then fetches attractions for that country.
export async function fetchAttractionsByCountry(countrySlug) {
  if (!hasSupabase()) {
    return countrySlug === 'indonesia' ? ALL_MOCK : []
  }

  const { data: country } = await supabase
    .from('countries')
    .select('id')
    .eq('slug', countrySlug)
    .maybeSingle()

  if (!country) {
    return countrySlug === 'indonesia' ? ALL_MOCK : []
  }

  const { data, error } = await supabase
    .from('attractions')
    .select('*, regions(name), best_time_data(id)')
    .eq('country_id', country.id)
    .order('name')

  if (error || !data || data.length === 0) {
    return countrySlug === 'indonesia' ? ALL_MOCK : []
  }

  return data.map(toAttraction)
}

// ─── Fetch by country UUID (Attraction page sibling list) ────────────────────

// Accepts a country UUID (attraction.countryId). In mock mode any falsy/unknown
// countryId falls back to the full Indonesia list (only mock country available).
export async function fetchAttractionsByCountryId(countryId) {
  if (!hasSupabase()) {
    return ALL_MOCK.map(mockToListing)
  }
  if (!countryId) return []

  const { data, error } = await supabase
    .from('attractions')
    .select('*, regions(name), best_time_data(id)')
    .eq('country_id', countryId)
    .order('name')

  if (error || !data || data.length === 0) return []

  return data.map(toAttraction)
}

// ─── Fetch single (Attraction page) ──────────────────────────────────────────

// Looks up by slug. Falls back to mock data (where id === slug).
export async function fetchAttractionBySlug(slug) {
  if (!hasSupabase()) {
    return ALL_MOCK.find((a) => a.id === slug) ?? null
  }

  const { data, error } = await supabase
    .from('attractions')
    .select('*, regions(name), best_time_data(id)')
    .eq('slug', slug)
    .maybeSingle()

  if (error || !data) {
    return ALL_MOCK.find((a) => a.id === slug) ?? null
  }

  return toAttraction(data)
}

// ─── Duplicate check ──────────────────────────────────────────────────────────

// Check whether an attraction with the given slug already exists.
// Slug is globally unique in the schema so one query is sufficient.
// Returns { exists: boolean, id: string|null, error: string|null }.
export async function checkAttractionDuplicate(slug) {
  if (!hasSupabase()) return { exists: false, id: null, error: null }

  const { data, error } = await supabase
    .from('attractions')
    .select('id')
    .eq('slug', slug)
    .maybeSingle()

  if (error) return { exists: false, id: null, error: error.message }
  return { exists: Boolean(data), id: data?.id ?? null, error: null }
}

// ─── Insert ───────────────────────────────────────────────────────────────────

// Accepts a camelCase attraction object. Returns error string or null.
export async function insertAttraction(attraction) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('attractions').insert({
    id: attraction.id,
    country_id: attraction.countryId,
    region_id: attraction.regionId || null,
    name: attraction.name,
    slug: attraction.slug,
    latitude: attraction.latitude ?? null,
    longitude: attraction.longitude ?? null,
    description: attraction.description || null,
    image_url: attraction.imageUrl || null,
  })

  return error ? error.message : null
}

// ─── Update ───────────────────────────────────────────────────────────────────

// Accepts a camelCase attraction object. Returns error string or null.
export async function updateAttraction(id, data) {
  if (!hasSupabase()) return null

  const { error } = await supabase
    .from('attractions')
    .update({
      country_id: data.countryId,
      region_id: data.regionId || null,
      name: data.name,
      slug: data.slug,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      description: data.description || null,
      image_url: data.imageUrl || null,
    })
    .eq('id', id)

  return error ? error.message : null
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteAttraction(id) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('attractions').delete().eq('id', id)

  return error ? error.message : null
}
