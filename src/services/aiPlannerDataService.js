// ─── AI Planner Data Service ──────────────────────────────────────────────────
//
// Fetches existing Supabase travel data for a matched destination so the AI
// Planner can display a data-availability summary.
//
// IMPORTANT: This service is read-only.  It never modifies any Supabase tables.
//
// Data fetched per country (all queries run in parallel):
//   • regions         – via country_id
//   • attractions     – via country_id (with nested hotel IDs for counting)
//   • hotels          – derived from attractions join, not a separate query
//   • best_time_data  – count via attractions join
//
// Error policy:
//   • One failing query adds a warning and returns [] for that field.
//   • The whole call never throws — callers always get a usable result object.

import { hasSupabase, supabase } from '../config/supabase'
import { deduplicateAttractions } from '../utils/attractionDeduplication'

// ─── Result shape ─────────────────────────────────────────────────────────────

/**
 * Build a safe empty-data result.
 * @param {object|null} country  - The matched country (dataset or Supabase object)
 * @param {string|null} [error]  - Top-level error message, if any
 */
function emptyResult(country, error = null) {
  return {
    country,
    regions:     [],
    attractions: [],
    hotels:      [],
    bestTime:    null,
    warnings:    [],
    error,
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Fetch Supabase travel data for a matched country.
 *
 * @param {object} matchedCountry  - Country object from matchDestination()
 *                                   Must have at least a `slug` property.
 * @returns {Promise<{
 *   country:     object,
 *   regions:     Array,
 *   attractions: Array,
 *   hotels:      Array,
 *   bestTime:    null,
 *   warnings:    string[],
 *   error:       string|null
 * }>}
 */
export async function fetchPlannerDataForCountry(matchedCountry) {
  // Guard: no slug → nothing to fetch
  if (!matchedCountry?.slug) {
    return emptyResult(matchedCountry, 'No country slug available.')
  }

  // Guard: Supabase not configured → return graceful empty result
  if (!hasSupabase()) {
    return emptyResult(matchedCountry)
  }

  // ── Step 1: Resolve country UUID from slug ─────────────────────────────────
  const { data: countryRow, error: countryErr } = await supabase
    .from('countries')
    .select('id, name, slug, code')
    .eq('slug', matchedCountry.slug)
    .maybeSingle()

  if (countryErr) {
    return emptyResult(matchedCountry, `Country lookup failed: ${countryErr.message}`)
  }

  if (!countryRow) {
    // Country exists in the dataset but hasn't been imported into Supabase yet.
    return emptyResult(matchedCountry)
  }

  const countryId = countryRow.id
  const resolvedCountry = {
    id:   countryRow.id,
    name: countryRow.name,
    slug: countryRow.slug ?? matchedCountry.slug,
    code: countryRow.code ?? '',
  }

  // ── Step 2: Parallel queries — each isolated so one failure ≠ total crash ──
  const warnings = []

  const [regionsRes, attractionsRes] = await Promise.all([

    // Regions for this country
    supabase
      .from('regions')
      .select('id, name, slug')
      .eq('country_id', countryId)
      .order('name'),

    // Attractions with region name, hotel details and best_time_data IDs
    supabase
      .from('attractions')
      .select('id, name, slug, regions(name), hotels(id, name, location, price_range, rating), best_time_data(id)')
      .eq('country_id', countryId)
      .order('name'),
  ])

  // ── Regions ────────────────────────────────────────────────────────────────
  let regions = []
  if (regionsRes.error) {
    warnings.push(`Regions: ${regionsRes.error.message}`)
  } else {
    regions = (regionsRes.data ?? []).map((r) => ({
      id:   r.id,
      name: r.name,
      slug: r.slug ?? '',
    }))
  }

  // ── Attractions + Hotels + BestTime ────────────────────────────────────────
  let attractions = []
  let hotels      = []

  if (attractionsRes.error) {
    warnings.push(`Attractions: ${attractionsRes.error.message}`)
  } else {
    const rows = attractionsRes.data ?? []

    attractions = deduplicateAttractions(rows.map((a) => ({
      id:          a.id,
      name:        a.name,
      slug:        a.slug ?? '',
      region:      a.regions?.name ?? '',
      hotelCount:  (a.hotels ?? []).length,
      hasBestTime: (a.best_time_data ?? []).length > 0,
    })))

    // Hotels are surfaced as a flat list with name/area/price/rating for recommendations
    hotels = rows.flatMap((a) =>
      (a.hotels ?? []).map((h) => ({
        id:          h.id,
        attractionId: a.id,
        name:        h.name        ?? '',
        area:        h.location    ?? '',
        priceRange:  h.price_range ?? '',
        rating:      h.rating      ?? null,
      })),
    )
  }

  return {
    country:     resolvedCountry,
    regions,
    attractions,
    hotels,
    bestTime:    null,   // reserved for future best_time aggregation per country
    warnings,
    error:       null,
  }
}
