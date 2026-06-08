import { hasSupabase, supabase } from '../config/supabase'
import { indonesiaMockData } from '../data/indonesia'
import { deduplicateAttractions } from '../utils/attractionDeduplication'

const PER_TYPE = 5

// ─── Mock fallback ────────────────────────────────────────────────────────────

function searchMock(query) {
  const q = query.toLowerCase()
  const results = []

  // Country
  if ('indonesia'.includes(q)) {
    results.push({
      id: 'indonesia',
      type: 'country',
      name: 'Indonesia',
      subtitle: '',
      url: '/country/indonesia',
    })
  }

  // Regions
  indonesiaMockData.regions.forEach((name, i) => {
    if (name.toLowerCase().includes(q)) {
      results.push({
        id: `mock-region-${i}`,
        type: 'region',
        name,
        subtitle: 'Indonesia',
        url: '/country/indonesia',
      })
    }
  })

  // Attractions + their hotels
  indonesiaMockData.attractions.forEach((a) => {
    if (a.name.toLowerCase().includes(q)) {
      results.push({
        id: a.id,
        type: 'attraction',
        name: a.name,
        subtitle: a.region ?? '',
        url: `/attraction/${a.id}`,
      })
    }
    ;(a.hotels ?? []).forEach((h) => {
      if (h.name.toLowerCase().includes(q)) {
        results.push({
          id: h.id,
          type: 'hotel',
          name: h.name,
          subtitle: a.name,
          url: `/attraction/${a.id}`,
        })
      }
    })
  })

  return results
}

// ─── Supabase search ─────────────────────────────────────────────────────────

export async function search(query) {
  if (!query || query.trim().length < 2) return []

  if (!hasSupabase()) return searchMock(query.trim())

  try {
    const pattern = `%${query.trim()}%`

    const [
      { data: countries },
      { data: regions },
      { data: attractions },
      { data: hotels },
    ] = await Promise.all([
      supabase
        .from('countries')
        .select('id, name, slug')
        .ilike('name', pattern)
        .limit(PER_TYPE),
      supabase
        .from('regions')
        .select('id, name, slug, countries(name, slug)')
        .ilike('name', pattern)
        .limit(PER_TYPE),
      supabase
        .from('attractions')
        .select('id, name, slug, regions(name)')
        .ilike('name', pattern)
        .limit(PER_TYPE),
      supabase
        .from('hotels')
        .select('id, name, attractions(name, slug)')
        .ilike('name', pattern)
        .limit(PER_TYPE),
    ])

    const results = []

    ;(countries ?? []).forEach((c) =>
      results.push({
        id: c.id,
        type: 'country',
        name: c.name,
        subtitle: '',
        url: `/country/${c.slug}`,
      }),
    )

    ;(regions ?? []).forEach((r) =>
      results.push({
        id: r.id,
        type: 'region',
        name: r.name,
        subtitle: r.countries?.name ?? '',
        url: r.countries?.slug ? `/country/${r.countries.slug}` : '/',
      }),
    )

    // Deduplicate attraction results before adding to the combined list.
    const rawAttrResults = (attractions ?? []).map((a) => ({
      id:       a.id,
      type:     'attraction',
      name:     a.name,
      slug:     a.slug,
      subtitle: a.regions?.name ?? '',
      url:      `/attraction/${a.slug}`,
    }))
    deduplicateAttractions(rawAttrResults).forEach(({ slug: _slug, ...r }) =>
      results.push(r),
    )

    ;(hotels ?? []).forEach((h) =>
      results.push({
        id: h.id,
        type: 'hotel',
        name: h.name,
        subtitle: h.attractions?.name ?? '',
        url: h.attractions?.slug ? `/attraction/${h.attractions.slug}` : '/',
      }),
    )

    return results
  } catch {
    return searchMock(query.trim())
  }
}
