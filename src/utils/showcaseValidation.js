/**
 * Phase 25H: Showcase Validation Utilities
 *
 * Checks each Tier 1 premium country for correct hero image, valid attraction
 * image entries, and absence of known-bad image service URLs.
 *
 * Used exclusively by src/pages/ShowcaseCheck.jsx — not imported at runtime.
 */

import { COUNTRY_HERO_IMAGES, isBadHeroImage } from '../data/countryHeroImages'
import {
  ATTRACTION_IMAGE_FALLBACKS,
  getAttractionCardCategory,
} from '../data/attractionImageFallbacks'
import { PREMIUM_COUNTRIES } from '../data/premiumCountries'

// ── Individual checkers ────────────────────────────────────────────────────

/**
 * Checks whether a country has a valid, non-bad-service hero image entry.
 *
 * @param {string} slug
 * @returns {{ status: 'ok'|'missing'|'bad', note: string }}
 */
export function checkCountryHeroStatus(slug) {
  const entry = COUNTRY_HERO_IMAGES[slug]
  if (!entry) {
    return { status: 'missing', note: 'No entry in COUNTRY_HERO_IMAGES' }
  }

  const imageUrl = typeof entry === 'string' ? entry : entry.imageUrl
  if (!imageUrl) {
    return { status: 'missing', note: 'Entry has no imageUrl' }
  }
  if (isBadHeroImage(imageUrl)) {
    return { status: 'bad', note: 'Bad image service detected in URL' }
  }

  // Extract the filename part for a short human-readable note
  const filename = decodeURIComponent(
    imageUrl.split('Special:Redirect/file/')[1]?.split('&')[0] ?? imageUrl,
  )
  return { status: 'ok', note: filename }
}

/**
 * Checks an attraction slug against the fallbacks dataset.
 *
 * Statuses:
 *   'ok'          — entry has a non-bad imageUrl
 *   'placeholder' — entry exists but has no imageUrl (category CSS placeholder)
 *   'derived'     — no entry; category comes from slug-keyword derivation
 *   'bad'         — entry has a bad-service imageUrl
 *
 * @param {string} slug
 * @returns {{ status: 'ok'|'placeholder'|'derived'|'bad', note: string }}
 */
export function checkAttractionImageStatus(slug) {
  const entry = ATTRACTION_IMAGE_FALLBACKS[slug]
  const category = getAttractionCardCategory(slug)

  if (!entry) {
    return {
      status: 'derived',
      note: `No entry — derived category: ${category}`,
    }
  }
  if (!entry.imageUrl) {
    return {
      status: 'placeholder',
      note: `Explicit category placeholder: ${entry.category ?? category}`,
    }
  }
  if (isBadHeroImage(entry.imageUrl)) {
    return {
      status: 'bad',
      note: 'Bad image service detected in entry.imageUrl',
    }
  }
  const filename = decodeURIComponent(
    entry.imageUrl.split('Special:Redirect/file/')[1]?.split('&')[0] ??
      entry.imageUrl,
  )
  return { status: 'ok', note: `Wikimedia: ${filename}` }
}

// ── Per-country validation ─────────────────────────────────────────────────

/**
 * Validates a single premium country entry.
 *
 * @param {{ slug, name, requiredAttractions: string[] }} countryEntry
 * @returns {object} Validation result for display in ShowcaseCheck
 */
export function validatePremiumCountry(countryEntry) {
  const { slug, name, requiredAttractions } = countryEntry

  const hero = checkCountryHeroStatus(slug)
  const details = requiredAttractions.map((attrSlug) => ({
    slug: attrSlug,
    ...checkAttractionImageStatus(attrSlug),
  }))

  return {
    slug,
    name,
    hero,
    attractionCount: requiredAttractions.length,
    attractionsWithImage: details.filter((d) => d.status === 'ok').length,
    attractionsWithPlaceholder: details.filter((d) => d.status === 'placeholder').length,
    attractionsMissing: details.filter((d) => d.status === 'derived').length,
    attractionsBad: details.filter((d) => d.status === 'bad').length,
    details,
  }
}

// ── Full run ───────────────────────────────────────────────────────────────

/**
 * Runs validation for all Tier 1 premium countries.
 * @returns {ReturnType<typeof validatePremiumCountry>[]}
 */
export function runShowcaseValidation() {
  return PREMIUM_COUNTRIES.map(validatePremiumCountry)
}
