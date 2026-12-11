// ─── Saved Trips Service ──────────────────────────────────────────────────────
//
// Handles saving AI-generated trip itineraries to the saved_trips Supabase table.
//
// Run the following SQL once in your Supabase SQL editor to create the table:
//
//   CREATE TABLE IF NOT EXISTS saved_trips (
//     id               uuid primary key default gen_random_uuid(),
//     user_id          uuid references auth.users(id) not null,
//     destination      text not null,
//     destination_slug text,
//     trip_title       text,
//     trip_days        int,
//     budget_amount    numeric,
//     budget_currency  text,
//     travel_style     text,
//     interests        text[],
//     trip_data        jsonb not null,
//     created_at       timestamptz default now(),
//     updated_at       timestamptz default now()
//   );
//
//   -- Enable row-level security so users can only access their own trips
//   ALTER TABLE saved_trips ENABLE ROW LEVEL SECURITY;
//
//   CREATE POLICY "Users manage own saved trips"
//     ON saved_trips
//     FOR ALL
//     USING  (auth.uid() = user_id)
//     WITH CHECK (auth.uid() = user_id);

import { supabase, hasSupabase } from '../config/supabase'

const TABLE = 'saved_trips'

/**
 * Save a generated trip itinerary to Supabase.
 *
 * @param {string}      userId         - Authenticated user UUID
 * @param {object}      formData       - Raw form inputs from AiPlanner
 * @param {object|null} destMatch      - Result from matchDestination() (may be null)
 * @param {object}      itineraryData  - Result object from generateItinerary()
 */
export async function saveTrip(userId, formData, destMatch, itineraryData) {
  if (!hasSupabase()) throw new Error('Supabase is not configured.')
  if (!userId) throw new Error('User not authenticated.')
  if (!itineraryData) throw new Error('No itinerary to save.')

  const destination = (itineraryData.destination || formData.destination || '').trim()
  if (!destination) throw new Error('Destination is required.')

  const budgetAmount =
    formData.budget !== '' && formData.budget != null
      ? parseFloat(formData.budget) || null
      : null

  const row = {
    user_id:          userId,
    destination,
    destination_slug: destMatch?.matched ? (destMatch.slug ?? null) : null,
    trip_title:       `${destination} – ${itineraryData.days} Day Trip`,
    trip_days:        itineraryData.days ?? null,
    budget_amount:    budgetAmount,
    budget_currency:  formData.currency || 'USD',
    travel_style:     formData.travelStyle || null,
    interests:        Array.isArray(formData.interests) ? formData.interests : [],
    trip_data: {
      formInputs:      { ...formData },
      destinationInfo: destMatch ?? null,
      itinerary:       itineraryData.itinerary ?? [],
      budgetBreakdown: itineraryData.budgetBreakdown ?? [],
      summary:         itineraryData.summary ?? '',
      budget:          itineraryData.budget ?? null,
      travelStyle:     itineraryData.travelStyle ?? null,
      transport:       itineraryData.transport ?? null,
      accommodation:   itineraryData.accommodation ?? null,
      foodHighlights:  itineraryData.foodHighlights ?? [],
      safetyNotes:     itineraryData.safetyNotes ?? [],
      transportInfo:   itineraryData.transportInfo ?? {},
      bestTimeNote:    itineraryData.bestTimeNote ?? '',
      realHotels:      itineraryData.realHotels ?? [],
      source:          itineraryData.source ?? null,
      route:           itineraryData.route ?? null,
      evidence:        itineraryData.evidence ?? null,
      generatedAt:     itineraryData.generatedAt ?? new Date().toISOString(),
    },
  }

  const { error } = await supabase.from(TABLE).insert(row)
  if (error) {
    console.error('saveTrip failed:', error.code, error.message)
    throw error
  }
}

/**
 * Fetch all saved trips for a user (summary columns only — no trip_data).
 * Ordered newest first.
 *
 * @param {string} userId - Authenticated user UUID
 * @returns {Promise<Array>}
 */
export async function fetchSavedTrips(userId) {
  if (!hasSupabase() || !userId) return []

  const { data, error } = await supabase
    .from(TABLE)
    .select('id, destination, destination_slug, trip_title, trip_days, budget_amount, budget_currency, travel_style, interests, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('fetchSavedTrips failed:', error.code, error.message)
    throw error
  }
  return data ?? []
}

/**
 * Fetch a single saved trip by ID (full row including trip_data).
 * Supabase RLS ensures only the owning user can retrieve it.
 *
 * @param {string} tripId - Trip UUID
 * @returns {Promise<object|null>}
 */
export async function fetchSavedTrip(tripId) {
  if (!hasSupabase() || !tripId) return null

  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('id', tripId)
    .maybeSingle()

  if (error) {
    console.error('fetchSavedTrip failed:', error.code, error.message)
    throw error
  }
  return data
}

/**
 * Delete a saved trip by ID.
 * Supabase RLS ensures users can only delete their own trips.
 *
 * @param {string} tripId - Trip UUID
 */
export async function deleteSavedTrip(tripId) {
  if (!hasSupabase() || !tripId) return

  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq('id', tripId)

  if (error) {
    console.error('deleteSavedTrip failed:', error.code, error.message)
    throw error
  }
}
