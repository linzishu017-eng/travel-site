// ─── Attraction Deduplication ─────────────────────────────────────────────────
//
// Detects and merges duplicate attractions for display purposes.
// No database rows are modified — duplicates are only hidden in the UI.
//
// Two-layer strategy:
//   1. Explicit alias map  – handles complex name variants (e.g. "The Great Wall"
//      vs "Great Wall of China (Badaling)") defined in attractionAliases.js.
//   2. Fuzzy normalization – catches simple variants that normalise to the same
//      string (e.g. "The Eiffel Tower" → "eiffel tower" == "Eiffel Tower").
//
// Canonical selection priority (highest score wins):
//   1. Has an image URL
//   2. Has a description longer than 50 characters
//   3. Has valid coordinates (latitude + longitude)
//   4. Has best-time data
//
// Public API:
//   deduplicateAttractions(attractions)  – main filter used in pages/services
//   detectPossibleDuplicates(attractions) – for Admin: returns a Set of IDs
//   isKnownAlias(slug)                   – true if slug is a listed alias

import {
  ATTRACTION_ALIASES,
  ALIAS_TO_CANONICAL,
} from '../data/attractionAliases'

// ─── Name normalisation ───────────────────────────────────────────────────────

/**
 * Normalise an attraction name for fuzzy comparison.
 * Removes: parenthetical text, punctuation, leading "the", extra whitespace.
 *
 * Examples:
 *   "The Great Wall"              → "great wall"
 *   "Great Wall of China (Badaling)" → "great wall of china"
 *   "Colosseum (Rome)"            → "colosseum"
 *   "Mount Fuji"                  → "mount fuji"
 */
export function normalizeName(name) {
  return (name ?? '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')      // remove parenthetical text
    .replace(/[''`]/g, '')        // remove apostrophes / backticks
    .replace(/[^a-z0-9\s]/g, '')  // remove remaining punctuation
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^the\s+/, '')       // strip leading "the "
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

/**
 * Score an attraction for canonical preference.
 * Higher score = more likely to be kept as the representative record.
 */
function attractionScore(attraction) {
  let score = 0
  if (attraction.imageUrl)                                        score += 10
  if (attraction.description && attraction.description.length > 50) score += 5
  if (
    typeof attraction.latitude  === 'number' &&
    typeof attraction.longitude === 'number'
  )                                                               score += 3
  if (attraction.hasBestTime)                                     score += 2
  return score
}

// ─── Main deduplication ───────────────────────────────────────────────────────

/**
 * Given an array of attractions, return only the canonical/unique set.
 *
 * The input array is NOT mutated. Records that are considered duplicates are
 * omitted; the best representative from each group is returned.
 *
 * @param {Array} attractions  – Normalised attraction objects (from any service).
 * @returns {Array}            – Deduplicated array, preserving original object
 *                               references for the kept records.
 */
export function deduplicateAttractions(attractions) {
  if (!attractions || attractions.length === 0) return attractions ?? []

  // ── Layer 1: explicit alias map ─────────────────────────────────────────────
  // Build a fast lookup: slug → attraction
  const slugMap = new Map(
    attractions
      .filter((a) => a.slug)
      .map((a) => [a.slug, a]),
  )

  const hiddenSlugs = new Set()

  for (const [canonical, aliases] of Object.entries(ATTRACTION_ALIASES)) {
    const canonicalAttr   = slugMap.get(canonical)
    const presentAliases  = aliases
      .map((s) => slugMap.get(s))
      .filter(Boolean)

    if (canonicalAttr) {
      // Canonical is present → hide all alias variants in this list.
      presentAliases.forEach((a) => hiddenSlugs.add(a.slug))
    } else if (presentAliases.length > 1) {
      // No canonical present, but multiple alias variants found → keep the best,
      // hide the rest.
      presentAliases.sort((a, b) => attractionScore(b) - attractionScore(a))
      for (let i = 1; i < presentAliases.length; i++) {
        hiddenSlugs.add(presentAliases[i].slug)
      }
    }
  }

  // ── Layer 2: fuzzy normalisation ────────────────────────────────────────────
  // For records not already handled by the alias map, group by normalised name.
  // Within each group pick the highest-scoring record.
  const remaining = attractions.filter((a) => !hiddenSlugs.has(a.slug))

  // Map: normalised name → [attractions in this group]
  const normalGroups = new Map()

  for (const attraction of remaining) {
    const norm = normalizeName(attraction.name)
    if (!norm) {
      // Empty name after normalisation → keep as-is (shouldn't happen in practice)
      normalGroups.set(attraction.id ?? Math.random().toString(), [attraction])
      continue
    }

    if (normalGroups.has(norm)) {
      normalGroups.get(norm).push(attraction)
    } else {
      normalGroups.set(norm, [attraction])
    }
  }

  const result = []
  for (const group of normalGroups.values()) {
    if (group.length === 1) {
      result.push(group[0])
    } else {
      // Multiple records with the same normalised name → keep the best-scoring one.
      group.sort((a, b) => attractionScore(b) - attractionScore(a))
      result.push(group[0])
    }
  }

  return result
}

// ─── Admin utilities ──────────────────────────────────────────────────────────

/**
 * Return true if the given slug is listed as a known alias in the alias map.
 * Used by Admin to show a "Possible duplicate" badge.
 */
export function isKnownAlias(slug) {
  return Boolean(slug && ALIAS_TO_CANONICAL[slug])
}

/**
 * Given a list of attractions, return a Set of attraction IDs that are likely
 * duplicates of another record in the same list.
 *
 * Covers both explicit aliases AND fuzzy normalisation collisions.
 * Used by Admin to render "Possible duplicate" badges without removing records.
 *
 * @param {Array} attractions
 * @returns {Set<string>}  – Set of attraction IDs flagged as possible duplicates.
 */
export function detectPossibleDuplicates(attractions) {
  if (!attractions || attractions.length === 0) return new Set()

  const duplicateIds = new Set()

  // ── Layer 1: explicit alias map ─────────────────────────────────────────────
  const slugToId = new Map(
    attractions.filter((a) => a.slug).map((a) => [a.slug, a.id]),
  )

  for (const [canonical, aliases] of Object.entries(ATTRACTION_ALIASES)) {
    const canonicalId    = slugToId.get(canonical)
    const presentAliases = aliases.map((s) => slugToId.get(s)).filter(Boolean)

    if (canonicalId && presentAliases.length > 0) {
      // Canonical + one or more aliases present → flag aliases as duplicates.
      presentAliases.forEach((id) => duplicateIds.add(id))
    } else if (!canonicalId && presentAliases.length > 1) {
      // Multiple aliases without canonical → flag all but the first as duplicates.
      for (let i = 1; i < presentAliases.length; i++) {
        duplicateIds.add(presentAliases[i])
      }
    }
  }

  // ── Layer 2: fuzzy normalisation ────────────────────────────────────────────
  // Group attractions by normalised name, flag all but the first in each group.
  const normalGroups = new Map() // norm → [id, ...]

  for (const attraction of attractions) {
    if (duplicateIds.has(attraction.id)) continue // already flagged
    const norm = normalizeName(attraction.name)
    if (!norm) continue
    if (normalGroups.has(norm)) {
      normalGroups.get(norm).push(attraction.id)
    } else {
      normalGroups.set(norm, [attraction.id])
    }
  }

  for (const ids of normalGroups.values()) {
    if (ids.length > 1) {
      // Flag all but the first occurrence.
      for (let i = 1; i < ids.length; i++) {
        duplicateIds.add(ids[i])
      }
    }
  }

  return duplicateIds
}
