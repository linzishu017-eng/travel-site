import { hasSupabase, supabase } from '../config/supabase'
import { indonesiaMockData } from '../data/indonesia'
import { slugify } from '../utils/slugify'

// ─── Mock fallback ────────────────────────────────────────────────────────────

const MOCK_REGIONS = indonesiaMockData.regions.map((name, i) => ({
  id: `mock-region-${i}`,
  countryId: 'indonesia',
  countryName: 'Indonesia',
  name,
  slug: name.toLowerCase().replace(/\s+/g, '-'),
}))

// ─── Fetch all (Admin) ────────────────────────────────────────────────────────

export async function fetchRegions() {
  if (!hasSupabase()) return MOCK_REGIONS

  const { data, error } = await supabase
    .from('regions')
    .select('id, country_id, name, slug, countries(name)')
    .order('name')

  if (error || !data || data.length === 0) return MOCK_REGIONS

  return data.map((r) => ({
    id: r.id,
    countryId: r.country_id,
    countryName: r.countries?.name ?? '',
    name: r.name,
    slug: r.slug,
  }))
}

// ─── Fetch by country (Attraction form dropdown) ──────────────────────────────

export async function fetchRegionsByCountry(countryId) {
  if (!hasSupabase()) {
    return MOCK_REGIONS.filter((r) => r.countryId === countryId)
  }

  const { data, error } = await supabase
    .from('regions')
    .select('id, country_id, name, slug')
    .eq('country_id', countryId)
    .order('name')

  if (error || !data) return []

  return data.map((r) => ({
    id: r.id,
    countryId: r.country_id,
    name: r.name,
    slug: r.slug,
  }))
}

// ─── Fetch by country slug (Country page) ────────────────────────────────────

// Accepts a country slug (e.g. 'indonesia'). Resolves to UUID internally,
// then fetches regions for that country.
export async function fetchRegionsByCountrySlug(countrySlug) {
  const mockFallback = MOCK_REGIONS.filter((r) => r.countryId === countrySlug)

  if (!hasSupabase()) return mockFallback

  // Step 1: resolve slug → UUID
  const { data: countryData } = await supabase
    .from('countries')
    .select('id')
    .eq('slug', countrySlug)
    .maybeSingle()

  const countryId = countryData?.id
  if (!countryId) return mockFallback

  // Step 2: fetch regions by country_id
  const { data, error } = await supabase
    .from('regions')
    .select('id, country_id, name, slug')
    .eq('country_id', countryId)
    .order('name')

  if (error || !data || data.length === 0) return mockFallback

  return data.map((r) => ({ id: r.id, countryId: r.country_id, name: r.name, slug: r.slug }))
}

// ─── Find or create ───────────────────────────────────────────────────────────

// Find an existing region for a country or create a new one.
// Pass null / undefined / '' as regionName to trigger the "General" fallback.
//
// Resolution order:
//   1. Slug match  (country_id + slugify(regionName))
//   2. Name match  (country_id + case-insensitive exact name)
//   3. Insert new row
//
// Returns { id: string|null, isNew: boolean, error: string|null }.
export async function findOrCreateRegion(countryId, regionName) {
  const trimmed = (regionName ?? '').trim() || 'General'
  const slug = slugify(trimmed)

  if (!hasSupabase()) {
    return { id: crypto.randomUUID(), isNew: true, error: null }
  }

  // 1. Check by slug (compound-unique: country_id + slug)
  const { data: bySlug, error: slugErr } = await supabase
    .from('regions')
    .select('id')
    .eq('country_id', countryId)
    .eq('slug', slug)
    .maybeSingle()

  if (slugErr) return { id: null, isNew: false, error: slugErr.message }
  if (bySlug) return { id: bySlug.id, isNew: false, error: null }

  // 2. Check by name (case-insensitive exact match)
  const { data: byName, error: nameErr } = await supabase
    .from('regions')
    .select('id')
    .eq('country_id', countryId)
    .ilike('name', trimmed)
    .maybeSingle()

  if (nameErr) return { id: null, isNew: false, error: nameErr.message }
  if (byName) return { id: byName.id, isNew: false, error: null }

  // 3. Insert new region
  const id = crypto.randomUUID()
  const { error: insertErr } = await supabase.from('regions').insert({
    id,
    country_id: countryId,
    name: trimmed,
    slug,
  })

  if (insertErr) return { id: null, isNew: false, error: insertErr.message }
  return { id, isNew: true, error: null }
}

// ─── Insert ───────────────────────────────────────────────────────────────────

// Accepts { id, countryId, name, slug }. Returns error string or null.
export async function insertRegion(region) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('regions').insert({
    id: region.id,
    country_id: region.countryId,
    name: region.name,
    slug: region.slug,
  })

  return error ? error.message : null
}

// ─── Update ───────────────────────────────────────────────────────────────────

// Accepts { name, slug, countryId }. Returns error string or null.
export async function updateRegion(id, data) {
  if (!hasSupabase()) return null

  const { error } = await supabase
    .from('regions')
    .update({ name: data.name, slug: data.slug, country_id: data.countryId })
    .eq('id', id)

  return error ? error.message : null
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteRegion(id) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('regions').delete().eq('id', id)

  return error ? error.message : null
}
