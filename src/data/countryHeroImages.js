/**
 * Curated hero images for country pages.
 *
 * Image priority (built by getCountryHeroUrls):
 *   1. Supabase country.image_url  — only if valid (non-empty, non-placeholder)
 *   2. COUNTRY_HERO_IMAGES[slug].imageUrl  — Wikimedia Commons primary
 *   3. COUNTRY_HERO_IMAGES[slug].altImageUrl — per-country Picsum seed (always loads)
 *   4. REGION_FALLBACK_IMAGES[region]  — continent-level Picsum seed
 *   5. GENERIC_TRAVEL_IMAGE  — last-resort Picsum seed
 *
 * Entry shapes in COUNTRY_HERO_IMAGES:
 *   - plain string: just the imageUrl, no objectPosition override
 *   - object { imageUrl, altImageUrl?, objectPosition? }
 *
 * CRITICAL DESIGN RULES (must be maintained when editing):
 *   - Each region fallback URL must be DIFFERENT from every country primary URL.
 *     (If they're the same, one 404 kills both levels of the cascade.)
 *   - altImageUrl uses slugPicsum(slug), which is STABLE (same seed → same image
 *     on every page load) and UNIQUE per country (different seeds).
 *   - Region fallback uses REGION_FALLBACK_IMAGES which are Picsum seeds distinct
 *     from every country alt seed and from GENERIC_TRAVEL_IMAGE.
 *
 * Images are sourced from Wikimedia Commons (CC-licensed). The Special:Redirect
 * API returns the thumbnail without requiring a hash or API key.
 */

// ── Internal helpers ────────────────────────────────────────────────────────

function wiki(filename, width = 1200) {
  return (
    'https://commons.wikimedia.org/w/index.php?title=Special:Redirect/file/' +
    encodeURIComponent(filename) +
    '&width=' +
    width
  )
}

/**
 * Stable per-country fallback: Picsum always returns the SAME photo for a
 * given seed. Different slugs → different seeds → different fallback photos.
 * Never conflicts with REGION_FALLBACK_IMAGES or GENERIC_TRAVEL_IMAGE seeds.
 */
function slugPicsum(slug) {
  return `https://picsum.photos/seed/ctry-${slug}/1200/600`
}

/**
 * Rejects null/undefined, empty strings, example.com placeholders, and
 * anything that isn't an http(s) URL.
 */
function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false
  const lower = url.toLowerCase().trim()
  if (!lower.startsWith('http')) return false
  if (lower.includes('example.com')) return false
  if (lower.includes('placeholder')) return false
  return true
}

// ── Primary dataset ─────────────────────────────────────────────────────────

export const COUNTRY_HERO_IMAGES = {
  // ── Americas ───────────────────────────────────────────────────────────────
  'brazil': {
    imageUrl:      wiki('Christ_the_Redeemer_-_Cristo_Redentor.jpg'),
    altImageUrl:   slugPicsum('brazil'),
    objectPosition: 'center 20%',   // shows statue head/arms, not just the base
  },
  'argentina':    wiki('Iguazu_Falls_on_Argentina_side.jpg'),
  'peru':         wiki('Machu_Picchu,_Peru_(2018).jpg'),
  'canada': {
    imageUrl:    wiki('Niagara_Falls,_Ontario.jpg'),
    altImageUrl: slugPicsum('canada'),
  },
  'united-states': {
    imageUrl:    wiki('Grand_Canyon_South_Rim.jpg'),
    altImageUrl: slugPicsum('united-states'),
  },
  'mexico':       wiki('Chichen_Itza_3.jpg'),
  'cuba':         wiki('Havana_center_aerial.jpg'),
  'colombia':     wiki('Cartagena_de_Indias_-_vista_aerea_(6997327578).jpg'),
  'chile':        wiki('Torres_del_Paine_pano_2013.jpg'),
  'bolivia':      wiki('Salar_Uyuni_Panorama_crp.jpg'),
  'ecuador':      wiki('Galapagos_giant_tortoise.jpg'),
  'costa-rica':   wiki('Arenal_Volcano,_Costa_Rica.jpg'),
  'jamaica':      wiki('Jamaica_Blue_Lagoon.jpg'),

  // ── Europe ────────────────────────────────────────────────────────────────
  'france': {
    imageUrl:    wiki('Eiffel_Tower_from_Champ_de_Mars,_Paris,_France_-_2015_II.jpg'),
    altImageUrl: slugPicsum('france'),  // safety net: altImageUrl ≠ region fallback URL
  },
  'italy': {
    imageUrl:    wiki('Colosseum_in_Rome,_Italy_-_April_2007.jpg'),
    altImageUrl: slugPicsum('italy'),
  },
  'spain': {
    imageUrl:    wiki('Sagrada_Família,_Barcelona.jpg'),
    altImageUrl: slugPicsum('spain'),
  },
  'germany': {
    imageUrl:    wiki('Neuschwanstein_Castle_SW_view.jpg'),
    altImageUrl: slugPicsum('germany'),
  },
  'united-kingdom': {
    imageUrl:    wiki('Palace_of_Westminster_from_the_dome_on_Methodist_Central_Hall.jpg'),
    altImageUrl: slugPicsum('united-kingdom'),
  },
  'switzerland': {
    imageUrl:    wiki('Matterhorn_from_Domhütte_-_2.jpg'),
    altImageUrl: slugPicsum('switzerland'),
  },
  'austria':        wiki('Schoenbrunn_front.jpg'),
  'netherlands':    wiki('Amsterdam_-_Rijksmuseum_and_Singel_canal.jpg'),
  'portugal':       wiki('Palácio_da_Pena_-_Sintra_-_2021.jpg'),
  'greece':         wiki('Oia_village,_Santorini,_Greece.jpg'),
  'norway':         wiki('Geirangerfjord,_Sunnmøre,_Norway,_2.jpg'),
  'iceland':        wiki('Northern_Lights_over_Jökulsárlón,_Iceland.jpg'),
  // Ireland: primary Wikimedia + per-country Picsum safety net
  'ireland': {
    imageUrl:    wiki('Cliffs_of_Moher_2012.jpg'),
    altImageUrl: slugPicsum('ireland'),  // guarantees Ireland ≠ Russia even in fallback
  },
  'czech-republic': wiki('Praha_pohled_z_veze_Karluv_most.jpg'),
  'hungary':        wiki('Budapest_-_Parliament.jpg'),
  'poland':         wiki('Wawel_Castle,_Krakow,_Poland.jpg'),
  'sweden':         wiki('Stockholm_from_Kaknästornet_2014.jpg'),
  'denmark':        wiki('Nyhavn_in_Copenhagen.jpg'),
  'finland':        wiki('Finland_-_Northern_Lights.jpg'),
  'turkey':         wiki('Blue_Mosque_dome.jpg'),
  // Russia: primary Wikimedia + per-country Picsum safety net
  'russia': {
    imageUrl:    wiki('Kremlin_from_Sofia_Embankment.jpg'),
    altImageUrl: slugPicsum('russia'),  // guarantees Russia ≠ Ireland even in fallback
  },
  'croatia':        wiki('Dubrovnik_Old_Town_Stradun_2.jpg'),
  'scotland':       wiki('Eilean_Donan_Castle,_Loch_Duich.jpg'),
  'monaco':         wiki('Monte_Carlo_Casino.jpg'),

  // ── Asia & Middle East ────────────────────────────────────────────────────
  // Japan: altImageUrl ensures Japan never shows the China/Great Wall region image
  'japan': {
    imageUrl:    wiki('Fuji_from_Yamanakako_2004-10-29.jpg'),
    altImageUrl: slugPicsum('japan'),
  },
  'china': {
    imageUrl:    wiki('The_Great_Wall_of_China_at_Jinshanling-edit.jpg'),
    altImageUrl: slugPicsum('china'),
  },
  'south-korea': {
    imageUrl:      wiki('Gyeongbokgung_Palace_Geunjeongjeon.jpg'),
    altImageUrl:   slugPicsum('south-korea'),
    objectPosition: 'center 35%',
  },
  'india':          wiki('Taj_Mahal_in_March_2004.jpg'),
  'thailand': {
    imageUrl:    wiki('Wat_Phra_Kaew,_Bangkok,_Thailand.jpg'),
    altImageUrl: slugPicsum('thailand'),
  },
  'vietnam':        wiki('Ha_Long_Bay,_Vietnam.jpg'),
  'cambodia':       wiki('Angkor_Wat,_Angkor_(2009).jpg'),
  'indonesia': {
    imageUrl:    wiki('Borobudur-temple-indonesia.jpg'),
    altImageUrl: slugPicsum('indonesia'),
  },
  'malaysia': {
    imageUrl:    wiki('Petronas_Towers_in_Kuala_Lumpur.jpg'),
    altImageUrl: slugPicsum('malaysia'),
  },
  'singapore': {
    imageUrl:    wiki('Marina_Bay_Sands_in_the_evening_-_20101120.jpg'),
    altImageUrl: slugPicsum('singapore'),
  },
  'philippines':    wiki('Chocolate_Hills_Bohol.jpg'),
  'nepal':          wiki('Mount_Everest_as_seen_from_Drukair2_PLW_edit.jpg'),
  'sri-lanka':      wiki('Sigiriya_rock_fortress.jpg'),
  'maldives':       wiki('Maldives_over_water_bungalow.jpg'),
  'myanmar':        wiki('Bagan,_Myanmar.jpg'),
  'bhutan':         wiki('Paro_Dzong.jpg'),
  'uae':            wiki('Burj_Khalifa_from_the_5_star_Jumeirah_at_Etihad_Towers.jpg'),
  'israel':         wiki('Jerusalem-2013(2)-Aerial_BW.jpg'),
  'jordan':         wiki('Petra_Jordan_BW_21.JPG'),
  'oman':           wiki('Mutrah_-_Muscat.jpg'),

  // ── Africa ────────────────────────────────────────────────────────────────
  'egypt': {
    imageUrl:    wiki('Egypt.Giza.Sphinx.01.jpg'),
    altImageUrl: slugPicsum('egypt'),
  },
  'morocco':        wiki('Place_Jemaa_el-Fna_at_night.jpg'),
  'south-africa':   wiki('Table_Mountain_Cableway_1.jpg'),
  'kenya':          wiki('Amboseli_Kilimanjaro_and_Elephants.jpg'),
  'tanzania':       wiki('Kilimanjaro_in_the_clouds_(2597785113).jpg'),
  'ethiopia':       wiki('Lalibela_(5108847673).jpg'),
  'ghana':          wiki('Cape_Coast_Castle_Ghana.jpg'),
  'senegal':        wiki('Ile_de_Gorée.jpg'),
  'namibia':        wiki('Sossusvlei_in_Namibia.jpg'),
  'madagascar':     wiki('Avenue_of_the_Baobabs_in_Madagascar.jpg'),
  'chad':           wiki('Sahara_desert_Libya.jpg'),

  // ── Oceania ───────────────────────────────────────────────────────────────
  'australia': {
    imageUrl:    wiki('Sydney_Opera_House_HDR.jpg'),
    altImageUrl: slugPicsum('australia'),
  },
  'new-zealand': {
    imageUrl:    wiki('Fiordland_National_Park_(New_Zealand).jpg'),
    altImageUrl: slugPicsum('new-zealand'),
  },
  'fiji':             wiki('Fiji_-_Nadi_Bay.jpg'),
  'papua-new-guinea': wiki('Papua_New_Guinea_highlands_village.jpg'),
}

// ── Region / continent fallback images ──────────────────────────────────────
/**
 * Continent-level fallback shown when both imageUrl AND altImageUrl fail.
 *
 * IMPORTANT: These seeds must NEVER match a country-primary URL or a country
 * altImageUrl seed. The seed prefix "rgn-" keeps them in a separate namespace
 * from country alt seeds ("ctry-") and from GENERIC_TRAVEL_IMAGE ("travel-").
 *
 * Picsum seeds are deterministic: same seed → same image every page load.
 */
export const REGION_FALLBACK_IMAGES = {
  europe:        'https://picsum.photos/seed/rgn-europe/1200/600',
  asia:          'https://picsum.photos/seed/rgn-asia/1200/600',
  americas:      'https://picsum.photos/seed/rgn-americas/1200/600',
  africa:        'https://picsum.photos/seed/rgn-africa/1200/600',
  oceania:       'https://picsum.photos/seed/rgn-oceania/1200/600',
  'middle-east': 'https://picsum.photos/seed/rgn-mideast/1200/600',
}

// ── Country → region mapping ─────────────────────────────────────────────────
/**
 * Maps each country slug to its continent key so buildHeroUrls can insert
 * the right region fallback before the generic one.
 */
export const COUNTRY_REGION = {
  // Europe
  'france': 'europe', 'italy': 'europe', 'spain': 'europe',
  'germany': 'europe', 'united-kingdom': 'europe', 'switzerland': 'europe',
  'austria': 'europe', 'netherlands': 'europe', 'portugal': 'europe',
  'greece': 'europe', 'norway': 'europe', 'iceland': 'europe',
  'ireland': 'europe', 'czech-republic': 'europe', 'hungary': 'europe',
  'poland': 'europe', 'sweden': 'europe', 'denmark': 'europe',
  'finland': 'europe', 'turkey': 'europe', 'russia': 'europe',
  'croatia': 'europe', 'scotland': 'europe', 'monaco': 'europe',

  // Asia
  'japan': 'asia', 'china': 'asia', 'south-korea': 'asia',
  'india': 'asia', 'thailand': 'asia', 'vietnam': 'asia',
  'cambodia': 'asia', 'indonesia': 'asia', 'malaysia': 'asia',
  'singapore': 'asia', 'philippines': 'asia', 'nepal': 'asia',
  'sri-lanka': 'asia', 'maldives': 'asia', 'myanmar': 'asia',
  'bhutan': 'asia',

  // Middle East
  'uae': 'middle-east', 'israel': 'middle-east',
  'jordan': 'middle-east', 'oman': 'middle-east',

  // Americas
  'brazil': 'americas', 'argentina': 'americas', 'peru': 'americas',
  'canada': 'americas', 'united-states': 'americas', 'mexico': 'americas',
  'cuba': 'americas', 'colombia': 'americas', 'chile': 'americas',
  'bolivia': 'americas', 'ecuador': 'americas', 'costa-rica': 'americas',
  'jamaica': 'americas',

  // Africa
  'egypt': 'africa', 'morocco': 'africa', 'south-africa': 'africa',
  'kenya': 'africa', 'tanzania': 'africa', 'ethiopia': 'africa',
  'ghana': 'africa', 'senegal': 'africa', 'namibia': 'africa',
  'madagascar': 'africa', 'chad': 'africa',

  // Oceania
  'australia': 'oceania', 'new-zealand': 'oceania',
  'fiji': 'oceania', 'papua-new-guinea': 'oceania',
}

// ── Generic last-resort fallback ──────────────────────────────────────────────
/**
 * Shown only when every image in the cascade has failed.
 * Seed "travel-landmark" is intentionally distinct from all region and country seeds.
 */
export const GENERIC_TRAVEL_IMAGE =
  'https://picsum.photos/seed/travel-landmark/1200/600'

// ── Exported helpers ──────────────────────────────────────────────────────────

/**
 * Returns an ordered list of image URLs to try for a given country slug.
 *
 * Priority:
 *   1. supabaseUrl  — only if valid (non-empty, non-placeholder, http)
 *   2. imageUrl     — Wikimedia primary
 *   3. altImageUrl  — per-country Picsum seed (stable, unique, always loads)
 *   4. region URL   — continent Picsum seed (different from every country seed)
 *   5. generic URL  — absolute last resort
 *
 * All URLs pass isValidImageUrl() before being added.
 * The caller hands this array to handleHeroError via heroUrls state.
 */
export function getCountryHeroUrls(slug, supabaseUrl = null) {
  const urls = []

  // 1. Supabase URL — skipped if null, empty, placeholder, or non-http
  if (isValidImageUrl(supabaseUrl)) urls.push(supabaseUrl)

  // 2 & 3. Dataset entry (primary + per-country alt)
  const entry = COUNTRY_HERO_IMAGES[slug]
  if (entry) {
    if (typeof entry === 'string') {
      if (isValidImageUrl(entry)) urls.push(entry)
    } else {
      if (isValidImageUrl(entry.imageUrl)) urls.push(entry.imageUrl)
      if (isValidImageUrl(entry.altImageUrl)) urls.push(entry.altImageUrl)
    }
  }

  // 4. Continent/region fallback — Picsum seed, never a country-specific landmark
  const region = COUNTRY_REGION[slug]
  if (region) {
    const regionUrl = REGION_FALLBACK_IMAGES[region]
    if (isValidImageUrl(regionUrl)) urls.push(regionUrl)
  }

  // 5. Generic last resort — always included
  urls.push(GENERIC_TRAVEL_IMAGE)

  return urls
}

/**
 * Returns the CSS object-position string for a country's hero image.
 * Only dataset entries that explicitly set objectPosition override the default.
 */
export function getHeroObjectPosition(slug) {
  const entry = COUNTRY_HERO_IMAGES[slug]
  return (typeof entry === 'object' && entry?.objectPosition)
    ? entry.objectPosition
    : 'center center'
}
