import { hasSupabase, supabase } from '../config/supabase'
import { indonesiaMockData } from '../data/indonesia'

// ─── Mock fallback ────────────────────────────────────────────────────────────

const MOCK_BEST_TIME_LIST = indonesiaMockData.attractions
  .filter((a) => a.bestTimeToVisit)
  .map((a, i) => ({
    id: `mock-bt-${i}`,
    attractionId: a.id,
    attractionName: a.name,
    bestMonths: a.bestTimeToVisit.bestMonths,
    weatherNotes: a.bestTimeToVisit.weatherNotes,
    crowdLevel: a.bestTimeToVisit.crowdLevel,
    reason: a.bestTimeToVisit.reason,
  }))

// ─── Fetch single (Attraction page) ──────────────────────────────────────────

// attractionId  — UUID from Supabase, or slug from mock (e.g. "mount-bromo").
// attractionSlug — slug used to find the mock fallback when attractionId is a UUID.
export async function fetchBestTimeByAttraction(attractionId, attractionSlug = null) {
  const mockKey = attractionSlug ?? attractionId

  if (!hasSupabase()) {
    const mock = indonesiaMockData.attractions.find((a) => a.id === mockKey)
    return mock?.bestTimeToVisit ?? null
  }

  const { data, error } = await supabase
    .from('best_time_data')
    .select('*')
    .eq('attraction_id', attractionId)
    .maybeSingle()

  if (error || !data) {
    // Fall back: check if the slug matches a mock attraction.
    const mock = indonesiaMockData.attractions.find((a) => a.id === mockKey)
    return mock?.bestTimeToVisit ?? null
  }

  return {
    bestMonths: data.best_months ?? [],
    weatherNotes: data.weather_notes ?? '',
    crowdLevel: data.crowd_level ?? '',
    reason: data.reason ?? '',
  }
}

// ─── Fetch all (Admin) ────────────────────────────────────────────────────────

export async function fetchBestTimeData() {
  if (!hasSupabase()) return MOCK_BEST_TIME_LIST

  const { data, error } = await supabase
    .from('best_time_data')
    .select('*, attractions(name)')
    .order('attraction_id')

  if (error || !data || data.length === 0) return MOCK_BEST_TIME_LIST

  return data.map((b) => ({
    id: b.id,
    attractionId: b.attraction_id,
    attractionName: b.attractions?.name ?? '',
    bestMonths: b.best_months ?? [],
    weatherNotes: b.weather_notes ?? '',
    crowdLevel: b.crowd_level ?? '',
    reason: b.reason ?? '',
  }))
}

// ─── Insert ───────────────────────────────────────────────────────────────────

// Accepts { attractionId, bestMonths, weatherNotes, crowdLevel, reason }.
// bestMonths should be an array of month abbreviations, e.g. ['Apr', 'May'].
// Returns { id, error } — id is the generated DB id (or a local placeholder).
export async function insertBestTime(bestTime) {
  if (!hasSupabase()) {
    return { id: `local-bt-${Date.now()}`, error: null }
  }

  const { data, error } = await supabase
    .from('best_time_data')
    .insert({
      attraction_id: bestTime.attractionId,
      best_months: bestTime.bestMonths,
      weather_notes: bestTime.weatherNotes,
      crowd_level: bestTime.crowdLevel,
      reason: bestTime.reason,
    })
    .select('id')
    .single()

  return { id: data?.id ?? null, error: error?.message ?? null }
}

// ─── Update ───────────────────────────────────────────────────────────────────

// Accepts { attractionId, bestMonths, weatherNotes, crowdLevel, reason }.
// Returns error string or null.
export async function updateBestTime(id, data) {
  if (!hasSupabase()) return null

  const { error } = await supabase
    .from('best_time_data')
    .update({
      attraction_id: data.attractionId,
      best_months: data.bestMonths,
      weather_notes: data.weatherNotes,
      crowd_level: data.crowdLevel,
      reason: data.reason,
    })
    .eq('id', id)

  return error ? error.message : null
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteBestTime(id) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('best_time_data').delete().eq('id', id)

  return error ? error.message : null
}
