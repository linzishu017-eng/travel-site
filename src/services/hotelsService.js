import { hasSupabase, supabase } from '../config/supabase'
import { indonesiaMockData } from '../data/indonesia'

// ─── Mock fallback ────────────────────────────────────────────────────────────

const MOCK_HOTELS = indonesiaMockData.attractions.flatMap((a) =>
  (a.hotels ?? []).map((h) => ({
    id: h.id,
    name: h.name,
    attractionId: a.id,
    attractionName: a.name,
    area: h.area,           // DB column is "location"; we expose "area" in the app
    priceRange: h.priceRange,
    priceLabel: h.priceLabel,
    rating: h.rating,
    reason: h.reason,
    bookingUrl: h.bookingUrl ?? '#',
  })),
)

// Maps a Supabase hotel row (snake_case) to a camelCase hotel object.
// DB uses "location"; the rest of the app uses "area" — mapped here.
function toHotel(row, attractionName = '') {
  return {
    id: row.id,
    name: row.name,
    attractionId: row.attraction_id,
    attractionName,
    area: row.location ?? '',        // DB: location → app: area
    priceRange: row.price_range ?? '',
    priceLabel: row.price_label ?? '',
    rating: Number(row.rating) || 0,
    reason: row.reason ?? '',
    imageUrl: row.image_url ?? '',
    bookingUrl: row.booking_url || '',
  }
}

// ─── Fetch all (Admin) ────────────────────────────────────────────────────────

export async function fetchHotels() {
  if (!hasSupabase()) return MOCK_HOTELS

  const [{ data: hotelData, error }, { data: attrData }] = await Promise.all([
    supabase.from('hotels').select('*').order('name'),
    supabase.from('attractions').select('id, name'),
  ])

  if (error || !hotelData || hotelData.length === 0) return MOCK_HOTELS

  const attrMap = new Map((attrData ?? []).map((a) => [a.id, a.name]))

  return hotelData.map((h) => toHotel(h, attrMap.get(h.attraction_id) ?? ''))
}

// ─── Fetch by attraction (Attraction page) ────────────────────────────────────

// attractionId — UUID when coming from Supabase, slug when from mock.
// attractionSlug — passed alongside UUID to use as mock-fallback key.
export async function fetchHotelsByAttraction(attractionId, attractionSlug = null) {
  const mockKey = attractionSlug ?? attractionId

  if (!hasSupabase()) {
    const mock = indonesiaMockData.attractions.find((a) => a.id === mockKey)
    return mock?.hotels ?? []
  }

  const { data, error } = await supabase
    .from('hotels')
    .select('*')
    .eq('attraction_id', attractionId)
    .order('rating', { ascending: false })

  if (error || !data || data.length === 0) {
    const mock = indonesiaMockData.attractions.find((a) => a.id === mockKey)
    return mock?.hotels ?? []
  }

  return data.map((h) => ({
    id: h.id,
    name: h.name,
    area: h.location ?? '',          // DB: location → app: area
    priceRange: h.price_range ?? '',
    priceLabel: h.price_label ?? '',
    rating: Number(h.rating) || 0,
    reason: h.reason ?? '',
    imageUrl: h.image_url ?? '',
    bookingUrl: h.booking_url || '',
  }))
}

// ─── Insert ───────────────────────────────────────────────────────────────────

// Accepts a camelCase hotel object (using "area"). Returns error string or null.
export async function insertHotel(hotel) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('hotels').insert({
    id: hotel.id,
    attraction_id: hotel.attractionId,
    name: hotel.name,
    location: hotel.area,            // app: area → DB: location
    price_range: hotel.priceRange,
    price_label: hotel.priceLabel,
    rating: hotel.rating,
    reason: hotel.reason,
    image_url: hotel.imageUrl || null,
    booking_url: hotel.bookingUrl || null,
  })

  return error ? error.message : null
}

// ─── Update ───────────────────────────────────────────────────────────────────

// Accepts a camelCase hotel object. Returns error string or null.
export async function updateHotel(id, data) {
  if (!hasSupabase()) return null

  const { error } = await supabase
    .from('hotels')
    .update({
      attraction_id: data.attractionId,
      name: data.name,
      location: data.area,
      price_range: data.priceRange,
      price_label: data.priceLabel,
      rating: data.rating,
      reason: data.reason,
      image_url: data.imageUrl || null,
      booking_url: data.bookingUrl || null,
    })
    .eq('id', id)

  return error ? error.message : null
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export async function deleteHotel(id) {
  if (!hasSupabase()) return null

  const { error } = await supabase.from('hotels').delete().eq('id', id)

  return error ? error.message : null
}
