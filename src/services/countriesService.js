import { hasSupabase, supabase } from '../config/supabase'
import { lookupCountry } from '../data/countriesDataset'

// ─── Mock fallback ────────────────────────────────────────────────────────────

const MOCK_COUNTRIES = [
  { id: 'indonesia', name: 'Indonesia', slug: 'indonesia', code: 'IDN' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Convert a Supabase row to the standard app shape.
function rowToCountry(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug ?? '',
    code: row.code ?? '',
    imageUrl: row.image_url ?? '',
    // Optional map-centre columns — null when not present in the schema
    centerLat: typeof row.center_lat === 'number' ? row.center_lat : null,
    centerLng: typeof row.center_lng === 'number' ? row.center_lng : null,
    mapZoom:   typeof row.map_zoom   === 'number' ? row.map_zoom   : null,
    // Optional country-facts columns — null until added to the Supabase schema.
    // fetchCountryBySlug uses select('*') so these will be picked up automatically
    // once the columns exist, without any further changes to this service.
    capital:      row.capital      ?? null,
    population:   row.population   ?? null,
    currency:     row.currency     ?? null,
    language:     row.language     ?? null,
    timezone:     row.timezone     ?? null,
    continent:    row.continent    ?? null,
    bestTime:     row.best_time    ?? null,
    // overview / description — used by the "About" section on the country page
    description:  row.description  ?? null,
  }
}

// Build a fallback country record from the local dataset.
// Supabase data always takes precedence over this.
function datasetFallback(slug) {
  const entry = lookupCountry(slug)
  if (!entry) return null
  return {
    id: entry.slug,            // synthetic id for non-Supabase countries
    name: entry.name,
    slug: entry.slug,
    code: entry.iso3,
    imageUrl: entry.image_url,
    centerLat: entry.center[0],
    centerLng: entry.center[1],
    mapZoom: entry.zoom,
    _fromDataset: true,        // flag so callers can detect fallback origin
    // The dataset region field (e.g. "Europe", "Asia") maps to continent.
    // This gives every country a free Continent fact even without Supabase data.
    continent: entry.region ?? null,
    capital: null, population: null, currency: null,
    language: null, timezone: null, bestTime: null,
    description: null,
  }
}

// ─── Fetch all ────────────────────────────────────────────────────────────────

export async function fetchCountries() {
  if (!hasSupabase()) return MOCK_COUNTRIES

  // Select only schema-guaranteed columns.
  // TODO: add image_url once confirmed to exist in the live Supabase schema.
  const { data, error } = await supabase
    .from('countries')
    .select('id, name, slug, code')
    .order('name')

  if (error || !data || data.length === 0) return MOCK_COUNTRIES

  return data.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug ?? '',
    code: c.code ?? '',
    imageUrl: '',
  }))
}

// ─── Fetch single ─────────────────────────────────────────────────────────────

// Priority: Supabase → dataset fallback → null
// Returns null only when the slug/id is genuinely unknown.
export async function fetchCountryBySlug(slug) {
  // 1. Try Supabase
  if (hasSupabase()) {
    const { data, error } = await supabase
      .from('countries')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()

    if (!error && data) {
      return rowToCountry(data)
    }
  }

  // 2. Dataset fallback (works without Supabase and for countries not yet imported)
  return datasetFallback(slug) ?? (MOCK_COUNTRIES.find((c) => c.slug === slug) ?? null)
}

// ─── Insert ───────────────────────────────────────────────────────────────────

// Accepts { id, name, slug, code }. Returns error string or null.
export async function insertCountry(country) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('countries').insert({
    id: country.id,
    name: country.name,
    slug: country.slug,
    code: country.code || null,
  })

  return error ? error.message : null
}

// ─── Upsert (duplicate-safe import) ───────────────────────────────────────────

// Safely imports a country from the dataset into Supabase.
// - If the slug already exists: reuses the existing record (no overwrite).
// - Optionally fills in missing `code` on the existing record.
// - Returns { isNew, id, message, error }.
//
// SAFE COLUMNS (confirmed in schema.sql): id, name, slug, code, created_at
// TODO: add image_url, center_lat, center_lng, map_zoom once those columns
//       are confirmed to exist in the live Supabase instance.

export async function upsertCountry(payload) {
  if (!hasSupabase()) {
    return { isNew: true, id: payload.id ?? crypto.randomUUID(), message: '', error: null }
  }

  // Check whether this slug already lives in the database.
  // Only select columns that are guaranteed to exist in the schema.
  const { data: existing, error: fetchErr } = await supabase
    .from('countries')
    .select('id, name, slug, code')
    .eq('slug', payload.slug)
    .maybeSingle()

  if (fetchErr) {
    console.error('[upsertCountry] slug-check failed for', payload.slug, fetchErr)
    return { isNew: false, id: null, message: '', error: fetchErr.message }
  }

  if (existing) {
    // Country already exists — update only blank fields, never overwrite custom data.
    const updates = {}
    if (!existing.code && payload.code) updates.code = payload.code

    if (Object.keys(updates).length > 0) {
      const { error: updateErr } = await supabase
        .from('countries')
        .update(updates)
        .eq('id', existing.id)
      if (updateErr) {
        console.warn('[upsertCountry] update missing fields failed for', payload.slug, updateErr)
      }
    }

    return {
      isNew:   false,
      id:      existing.id,
      message: 'Country already exists, using existing record.',
      error:   null,
    }
  }

  // Insert the new country using only schema-safe columns.
  const id = payload.id ?? crypto.randomUUID()
  const { error: insertErr } = await supabase.from('countries').insert({
    id,
    name: payload.name,
    slug: payload.slug,
    code: payload.code || null,
  })

  if (insertErr) {
    console.error('[upsertCountry] insert failed for', payload.slug, insertErr)
  }

  return {
    isNew:   !insertErr,
    id:      insertErr ? null : id,
    message: insertErr ? '' : `${payload.name} imported.`,
    error:   insertErr ? insertErr.message : null,
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────

// Accepts { name, slug, code }. Returns error string or null.
export async function updateCountry(id, data) {
  if (!hasSupabase()) return null

  const { error } = await supabase
    .from('countries')
    .update({ name: data.name, slug: data.slug, code: data.code || null })
    .eq('id', id)

  return error ? error.message : null
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteCountry(id) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('countries').delete().eq('id', id)

  return error ? error.message : null
}
