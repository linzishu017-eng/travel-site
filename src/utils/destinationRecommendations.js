import curatedAttractions from '../data/curatedAttractions'
import { lookupCountry } from '../data/countriesDataset'

const placesBySlug = new Map(curatedAttractions.map((place) => [place.slug, place]))
const placesByCountry = new Map()
for (const place of curatedAttractions) {
  if (!placesByCountry.has(place.countrySlug)) placesByCountry.set(place.countrySlug, [])
  placesByCountry.get(place.countrySlug).push(place)
}

export function recommendCountries(favorites, interest) {
  const savedCountries = new Set()
  const regions = new Map()
  for (const favorite of favorites.countries) {
    const country = lookupCountry(favorite.slug || favorite.id)
    if (!country) continue
    savedCountries.add(country.slug)
    if (!regions.has(country.region)) regions.set(country.region, country.name)
  }

  const categories = new Map()
  const savedPlaces = new Set([
    ...favorites.attractions.map((item) => item.slug || item.id),
    ...favorites.hotels.map((item) => item.attractionSlug),
  ])
  for (const slug of savedPlaces) {
    const place = placesBySlug.get(slug)
    if (place && !categories.has(place.category)) categories.set(place.category, place.name)
  }

  const recommendations = []
  for (const [slug, places] of placesByCountry) {
    const country = lookupCountry(slug)
    if (!country || savedCountries.has(slug)) continue
    const candidates = places.filter((place) =>
      !savedPlaces.has(place.slug) && (!interest || place.category === interest))
    if (!candidates.length) continue

    const similar = candidates.filter((place) => categories.has(place.category))
    const regionMatch = regions.get(country.region)
    if (!interest && !similar.length && !regionMatch) continue
    const example = similar[0] || candidates[0]
    recommendations.push({
      country,
      example: example.name,
      relatedPlace: categories.get(example.category),
      relatedCountry: regionMatch,
      affinity: Number(Boolean(regionMatch)) + Number(Boolean(similar.length)),
      matchingCount: similar.length || candidates.length,
    })
  }

  return recommendations.sort((a, b) =>
    b.affinity - a.affinity || b.matchingCount - a.matchingCount ||
    a.country.name.localeCompare(b.country.name, 'en')
  ).slice(0, 3)
}
