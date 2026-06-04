import { supabase, hasSupabase } from '../config/supabase'

const TABLE = 'user_favorites'

/**
 * Convert a local item object into a Supabase row.
 *
 * item_image is repurposed to carry hotel navigation metadata
 * (attractionSlug + attractionName) as a JSON string because the
 * table has no dedicated columns for those fields.
 */
function itemToRow(userId, type, item) {
  let meta = null
  if (type === 'hotels') {
    meta = JSON.stringify({
      attractionSlug: item.attractionSlug ?? '',
      attractionName: item.attractionName ?? '',
    })
  }
  return {
    user_id: userId,
    item_type: type,
    item_id: String(item.id),
    item_name: item.name,
    item_image: meta,
  }
}

/**
 * Convert a Supabase row back into the local item shape expected by
 * FavoritesContext and the Favorites page.
 *
 * countries / attractions → { id, name, slug }
 * hotels                  → { id, name, attractionSlug, attractionName }
 */
function rowToItem(row) {
  const base = { id: row.item_id, name: row.item_name }
  if (row.item_type === 'hotels') {
    try {
      const meta = JSON.parse(row.item_image ?? '{}')
      return {
        ...base,
        attractionSlug: meta.attractionSlug ?? '',
        attractionName: meta.attractionName ?? '',
      }
    } catch {
      return { ...base, attractionSlug: '', attractionName: '' }
    }
  }
  // For countries and attractions, item_id IS the slug.
  return { ...base, slug: row.item_id }
}

/** Fetch all favorites for a user, grouped by item_type. */
export async function fetchFavorites(userId) {
  if (!hasSupabase() || !userId) {
    return { countries: [], attractions: [], hotels: [] }
  }

  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) throw error

  const result = { countries: [], attractions: [], hotels: [] }
  for (const row of data ?? []) {
    const type = row.item_type
    if (Object.prototype.hasOwnProperty.call(result, type)) {
      result[type].push(rowToItem(row))
    }
  }
  return result
}

/** Insert a single favorite row. */
export async function insertFavorite(userId, type, item) {
  if (!hasSupabase() || !userId) return
  const { error } = await supabase
    .from(TABLE)
    .insert(itemToRow(userId, type, item))
  if (error) throw error
}

/** Delete a single favorite row by item_type + item_id. */
export async function deleteFavorite(userId, type, itemId) {
  if (!hasSupabase() || !userId) return
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq('user_id', userId)
    .eq('item_type', type)
    .eq('item_id', String(itemId))
  if (error) throw error
}
