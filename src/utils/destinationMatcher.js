// ─── Destination Matcher ──────────────────────────────────────────────────────
//
// Resolves a user-typed destination string to a canonical country record.
//
// Matching order:
//   1. Supabase countries array (if populated — passed in from the caller)
//   2. Local COUNTRIES_DATASET (slug → ISO-3 → ISO-2 → aliases)
//      also tries slug-form and space-form of the input to handle:
//        "United Kingdom" (spaces) → slug "united-kingdom"
//        "united-kingdom" (already slug) → slug "united-kingdom"
//
// Examples:
//   "Japan"           → { matched: true,  displayName: "Japan",            slug: "japan" }
//   "japan"           → { matched: true,  displayName: "Japan",            slug: "japan" }
//   "JPN"             → { matched: true,  displayName: "Japan",            slug: "japan" }
//   "jp"              → { matched: true,  displayName: "Japan",            slug: "japan" }
//   "United Kingdom"  → { matched: true,  displayName: "United Kingdom",   slug: "united-kingdom" }
//   "UK"              → { matched: true,  displayName: "United Kingdom",   slug: "united-kingdom" }
//   "united-kingdom"  → { matched: true,  displayName: "United Kingdom",   slug: "united-kingdom" }
//   "taiwan"          → { matched: true,  displayName: "Taiwan (China)",   slug: "taiwan" }
//   "Narnia"          → { matched: false, displayName: "Narnia" }

import { lookupCountry } from '../data/countriesDataset'

// ─── Internal helpers ─────────────────────────────────────────────────────────

/** Lowercase + trim. */
function norm(str) {
  return str.toLowerCase().trim()
}

/** Convert spaces → hyphens, collapse repeats, strip edge hyphens. */
function toSlugForm(str) {
  return str
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Convert hyphens → spaces, collapse repeats, trim. */
function toSpaceForm(str) {
  return str.replace(/-+/g, ' ').replace(/\s+/g, ' ').trim()
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Match a destination string against Supabase countries (if loaded) and the
 * local dataset fallback.
 *
 * @param {string}  input      Raw user input, e.g. "Japan", "UK", "JPN", "japan"
 * @param {Array}   countries  Supabase countries array from the caller (may be [])
 *
 * @returns {{ matched: boolean, country?: object, displayName: string, slug?: string }}
 */
export function matchDestination(input, countries = []) {
  if (!input?.trim()) {
    return { matched: false, displayName: input ?? '' }
  }

  const normalized = norm(input)
  const slugForm   = toSlugForm(normalized)
  const spaceForm  = toSpaceForm(normalized)

  // ── 1. Try Supabase countries ──────────────────────────────────────────────
  if (Array.isArray(countries) && countries.length > 0) {
    const found = countries.find((c) => {
      const nameLow = norm(c.name  ?? '')
      const slugLow = norm(c.slug  ?? '')
      const codeLow = norm(c.code  ?? '')
      return (
        nameLow === normalized ||
        nameLow === spaceForm  ||
        slugLow === normalized ||
        slugLow === slugForm   ||
        codeLow === normalized
      )
    })

    if (found) {
      return {
        matched:     true,
        country:     found,
        displayName: found.name,
        slug:        found.slug,
      }
    }
  }

  // ── 2. Fall back to local dataset ─────────────────────────────────────────
  // Try three forms so that e.g. "United Kingdom" (spaces) also resolves.
  const datasetMatch =
    lookupCountry(normalized) ??   // covers: slug / iso3 / iso2 / aliases
    lookupCountry(slugForm)   ??   // "united kingdom"  → "united-kingdom"
    lookupCountry(spaceForm)  ??   // "united-kingdom"  → "united kingdom" (rarely needed)
    null

  if (datasetMatch) {
    return {
      matched:     true,
      country:     datasetMatch,
      displayName: datasetMatch.name,
      slug:        datasetMatch.slug,
    }
  }

  // ── 3. No match ────────────────────────────────────────────────────────────
  return { matched: false, displayName: input }
}
