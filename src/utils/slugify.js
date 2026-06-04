// ─── Shared slug / normalisation helpers ─────────────────────────────────────
//
// Centralised here so the same rules are applied everywhere:
//   - importService.js (region slug generation from static data)
//   - DataImportSection.jsx (runtime slug creation during import)
//   - regionsService.js / attractionsService.js (duplicate-check queries)

/**
 * Convert a human-readable name into a URL-safe, hyphenated slug.
 *
 * Steps:
 *  1. Unicode normalise (NFD) then strip combining diacritics (accents)
 *  2. Lowercase
 *  3. Remove characters that are not a-z, 0-9, space, or hyphen
 *  4. Trim
 *  5. Replace one-or-more spaces with a single hyphen
 *  6. Collapse repeated hyphens
 */
export function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip combining diacritics
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')   // keep only safe chars
    .trim()
    .replace(/\s+/g, '-')            // spaces → hyphens
    .replace(/-+/g, '-')             // collapse repeated hyphens
    .replace(/^-+|-+$/g, '')         // trim leading/trailing hyphens
}

/**
 * Produce a lowercase, whitespace-collapsed, punctuation-stripped string
 * suitable for loose equality comparisons (e.g. DB ilike queries).
 *
 * "Fushimi Inari-Shrine"  →  "fushimi inari shrine"
 * "Côte d'Azur"           →  "cote dazur"
 */
export function normalizeName(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip diacritics
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')   // remove punctuation → space
    .replace(/\s+/g, ' ')            // collapse spaces
    .trim()
}
