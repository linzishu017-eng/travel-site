import { hasSupabase, supabase } from '../config/supabase'
import { COUNTRIES_DATASET, lookupCountry } from '../data/countriesDataset'
import { indonesiaMockData } from '../data/indonesia'
import { deduplicateAttractions } from '../utils/attractionDeduplication'

const PER_TYPE = 5

// ─── Mock fallback ────────────────────────────────────────────────────────────

function searchCountries(query, locale) {
  const needle = query.trim().toLocaleLowerCase().normalize('NFC')
  const exact = lookupCountry(needle)
  const displayNames = new Intl.DisplayNames([locale || 'en'], { type: 'region' })
  return COUNTRIES_DATASET.map((country) => {
    // Keep the dataset's custom display names and aliases.
    const localized = country.slug === 'taiwan' ? country.name : (displayNames.of(country.iso2) || country.name)
    const names = [country.name, localized, country.slug].map((value) => value.toLocaleLowerCase())
    const rank = country === exact || names.includes(needle) ? 0
      : names.some((value) => value.startsWith(needle)) ? 1
      : names.some((value) => value.includes(needle)) ? 2 : -1
    return { country, rank, name: localized || country.name }
  }).filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, locale))
    .slice(0, PER_TYPE)
    .map(({ country, name }) => ({
      id: country.slug, type: 'country', name, subtitle: '', url: `/country/${country.slug}`,
    }))
}

function searchMock(query, countries) {
  const q = query.toLowerCase()
  const results = [...countries]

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

export async function search(query, locale = 'en') {
  if (!query || query.trim().length < 2) return []

  const fallbackCountries = searchCountries(query, locale)
  if (!hasSupabase()) return searchMock(query.trim(), fallbackCountries)

  try {
    const pattern = `%${query.trim().replace(/[\\%_]/g, (character) => '\\' + character)}%`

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

    const countryResults = new Map(fallbackCountries.map((country) => [country.url, country]))
    for (const country of countries ?? []) {
      if (!country.slug) continue
      const url = `/country/${lookupCountry(country.slug)?.slug || country.slug}`
      countryResults.set(url, {
        id: country.id, type: 'country', name: countryResults.get(url)?.name || country.name,
        subtitle: '', url: `/country/${country.slug}`,
      })
    }
    const results = [...countryResults.values()]

    ;(regions ?? []).filter((r) => r.countries?.slug).forEach((r) =>
      results.push({
        id: r.id,
        type: 'region',
        name: r.name,
        subtitle: r.countries?.name ?? '',
        url: `/country/${r.countries.slug}`,
      }),
    )

    // Deduplicate attraction results before adding to the combined list.
    const rawAttrResults = (attractions ?? []).filter((a) => a.slug).map((a) => ({
      id:       a.id,
      type:     'attraction',
      name:     a.name,
      slug:     a.slug,
      subtitle: a.regions?.name ?? '',
      url:      `/attraction/${a.slug}`,
    }))
    deduplicateAttractions(rawAttrResults).forEach(({ id, type, name, subtitle, url }) =>
      results.push({ id, type, name, subtitle, url }),
    )

    ;(hotels ?? []).filter((h) => h.attractions?.slug).forEach((h) =>
      results.push({
        id: h.id,
        type: 'hotel',
        name: h.name,
        subtitle: h.attractions?.name ?? '',
        url: `/attraction/${h.attractions.slug}`,
      }),
    )

    return results
  } catch {
    return searchMock(query.trim(), fallbackCountries)
  }
}
