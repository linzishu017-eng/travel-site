/**
 * Curated hero images for country pages.
 *
 * Image priority (built by getCountryHeroUrls):
 *   1. Supabase country.image_url  — only if valid (non-empty, non-bad-service)
 *   2. COUNTRY_HERO_IMAGES[slug].imageUrl  — Wikimedia Commons primary
 *   3. null → Country.jsx renders .country-hero--placeholder (continent-themed CSS gradient)
 *
 * IMPORTANT: Picsum Photos and similar random-image CDNs are intentionally
 * EXCLUDED from the cascade. Picsum seeds return deterministic but unrelated
 * images (e.g. Malaysia seed → laptop, Indonesia seed → Statue of Liberty).
 * A neutral CSS gradient is always preferable to a misleading photo.
 *
 * Entry shapes in COUNTRY_HERO_IMAGES:
 *   - plain string: just the imageUrl (no objectPosition override)
 *   - object { imageUrl, objectPosition? }
 *
 * All Wikimedia filenames in this dataset have been manually reviewed.
 * Images are sourced from Wikimedia Commons (CC-licensed).
 */

// ── Internal helpers ─────────────────────────────────────────────────────────

function wiki(filename, width = 1200) {
  return (
    'https://commons.wikimedia.org/w/index.php?title=Special:Redirect/file/' +
    encodeURIComponent(filename) +
    '&width=' +
    width
  )
}

// ── Bad-image detection ───────────────────────────────────────────────────────

/**
 * Returns true when a URL belongs to a service known to return wrong or
 * randomly-selected images that are unrelated to the requested subject.
 *
 *   - picsum.photos  : deterministic-per-seed but unrelated content
 *                      (Malaysia seed → laptop, Indonesia seed → Statue of Liberty)
 *   - source.unsplash.com : Unsplash Source API, deprecated 2022 — returns
 *                            random / redirected images
 *   - lorempixel.com : abandoned; returns arbitrary stock photos
 */
export function isBadHeroImage(url) {
  if (!url || typeof url !== 'string') return true
  const lower = url.toLowerCase()
  return (
    lower.includes('picsum.photos') ||
    lower.includes('source.unsplash.com') ||
    lower.includes('lorempixel.com')
  )
}

/**
 * Validates that a URL is safe to use as a hero image.
 * Rejects null/empty, non-http, placeholder strings, and known bad services.
 */
function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false
  const lower = url.toLowerCase().trim()
  if (!lower.startsWith('http')) return false
  if (lower.includes('example.com')) return false
  if (lower.includes('placeholder')) return false
  if (isBadHeroImage(lower)) return false
  return true
}

// ── Primary dataset ──────────────────────────────────────────────────────────

export const COUNTRY_HERO_IMAGES = {
  // ── Americas ─────────────────────────────────────────────────────────────
  'brazil': {
    imageUrl:       wiki('Christ_the_Redeemer_-_Cristo_Redentor.jpg'),
    objectPosition: 'center 20%',
  },
  'argentina':      wiki('Iguazu_Falls_on_Argentina_side.jpg'),
  'peru':           wiki('Machu_Picchu,_Peru_(2018).jpg'),
  'canada': {
    imageUrl:       wiki('Niagara_Falls,_Ontario.jpg'),
  },
  'united-states': {
    imageUrl:       wiki('Grand_Canyon_South_Rim.jpg'),
  },
  'mexico':         wiki('Chichen_Itza_3.jpg'),
  'cuba':           wiki('Havana_center_aerial.jpg'),
  'colombia':       wiki('Cartagena_de_Indias_-_vista_aerea_(6997327578).jpg'),
  'chile':          wiki('Torres_del_Paine_pano_2013.jpg'),
  'bolivia':        wiki('Salar_Uyuni_Panorama_crp.jpg'),
  'ecuador':        wiki('Galapagos_giant_tortoise.jpg'),
  'costa-rica':     wiki('Arenal_Volcano,_Costa_Rica.jpg'),
  'jamaica':        wiki('Jamaica_Blue_Lagoon.jpg'),

  // ── Europe ────────────────────────────────────────────────────────────────
  // Note: Eiffel_tower_paris.jpg is the verified-working replacement for the
  // previously-broken Eiffel_Tower_from_Champ_de_Mars...2015_II.jpg filename.
  'france': {
    imageUrl:       wiki('Eiffel_tower_paris.jpg'),
    objectPosition: 'center 30%',
  },
  // Note: Colosseum_in_Rome-April_2007-1-_copie_2B.jpg is the verified-working
  // replacement for Colosseum_in_Rome,_Italy_-_April_2007.jpg (broken).
  'italy': {
    imageUrl:       wiki('Colosseum_in_Rome-April_2007-1-_copie_2B.jpg'),
  },
  'spain': {
    imageUrl:       wiki('Sagrada_Família,_Barcelona.jpg'),
  },
  'germany': {
    imageUrl:       wiki('Neuschwanstein_Castle_SW_view.jpg'),
  },
  'united-kingdom': {
    imageUrl:       wiki('Palace_of_Westminster_from_the_dome_on_Methodist_Central_Hall.jpg'),
  },
  'switzerland': {
    imageUrl:       wiki('Matterhorn_from_Domhütte_-_2.jpg'),
  },
  'austria':        wiki('Schoenbrunn_front.jpg'),
  'netherlands':    wiki('Amsterdam_-_Rijksmuseum_and_Singel_canal.jpg'),
  'portugal':       wiki('Palácio_da_Pena_-_Sintra_-_2021.jpg'),
  'greece':         wiki('Oia_village,_Santorini,_Greece.jpg'),
  'norway':         wiki('Geirangerfjord,_Sunnmøre,_Norway,_2.jpg'),
  'iceland':        wiki('Northern_Lights_over_Jökulsárlón,_Iceland.jpg'),
  'ireland': {
    imageUrl:       wiki('Cliffs_of_Moher_2012.jpg'),
  },
  'czech-republic': wiki('Praha_pohled_z_veze_Karluv_most.jpg'),
  'hungary':        wiki('Budapest_-_Parliament.jpg'),
  'poland':         wiki('Wawel_Castle,_Krakow,_Poland.jpg'),
  'sweden':         wiki('Stockholm_from_Kaknästornet_2014.jpg'),
  'denmark':        wiki('Nyhavn_in_Copenhagen.jpg'),
  'finland':        wiki('Finland_-_Northern_Lights.jpg'),
  'turkey':         wiki('Blue_Mosque_dome.jpg'),
  'russia': {
    imageUrl:       wiki('Kremlin_from_Sofia_Embankment.jpg'),
  },
  'croatia':        wiki('Dubrovnik_Old_Town_Stradun_2.jpg'),
  'scotland':       wiki('Eilean_Donan_Castle,_Loch_Duich.jpg'),
  'monaco':         wiki('Monte_Carlo_Casino.jpg'),

  // ── Asia & Middle East ────────────────────────────────────────────────────
  // Note: Mt._Fuji_(5334430699).jpg is the verified-working replacement for
  // the previously-broken Fuji_from_Yamanakako_2004-10-29.jpg filename.
  'japan': {
    imageUrl:       wiki('Mt._Fuji_(5334430699).jpg'),
  },
  'china': {
    imageUrl:       wiki('The_Great_Wall_of_China_at_Jinshanling-edit.jpg'),
  },
  'south-korea': {
    imageUrl:       wiki('Gyeongbokgung_Palace_Geunjeongjeon.jpg'),
    objectPosition: 'center 35%',
  },
  'india': {
    imageUrl:       wiki('Taj_Mahal_in_March_2004.jpg'),
    objectPosition: 'center 40%',
  },
  'thailand': {
    imageUrl:       wiki('Wat_Phra_Kaew,_Bangkok,_Thailand.jpg'),
  },
  'vietnam':        wiki('Ha_Long_Bay,_Vietnam.jpg'),
  'cambodia':       wiki('Angkor_Wat,_Angkor_(2009).jpg'),
  'indonesia': {
    imageUrl:       wiki('Borobudur-temple-indonesia.jpg'),
  },
  'malaysia': {
    imageUrl:       wiki('Petronas_Towers_in_Kuala_Lumpur.jpg'),
  },
  'singapore': {
    imageUrl:       wiki('Marina_Bay_Sands_in_the_evening_-_20101120.jpg'),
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
    imageUrl:       wiki('Egypt.Giza.Sphinx.01.jpg'),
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
    imageUrl:       wiki('Sydney_Opera_House_HDR.jpg'),
  },
  'new-zealand': {
    imageUrl:       wiki('Fiordland_National_Park_(New_Zealand).jpg'),
  },
  'fiji':             wiki('Fiji_-_Nadi_Bay.jpg'),
  'papua-new-guinea': wiki('Papua_New_Guinea_highlands_village.jpg'),
}

// ── Country → continent mapping ───────────────────────────────────────────────

/**
 * Maps each country slug to its continent key.
 * Used by Country.jsx to apply a continent-themed CSS class to the hero
 * placeholder when no Wikimedia image is available.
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

/**
 * Returns the continent key for a country slug, or 'general' if unknown.
 * Used to apply a continent-themed gradient to the hero placeholder.
 */
export function getCountryContinent(slug) {
  return COUNTRY_REGION[slug] ?? 'general'
}

// ── Exported helpers ──────────────────────────────────────────────────────────

/**
 * Returns an ordered list of image URLs to try for a given country's hero.
 *
 * Priority:
 *   1. supabaseUrl  — only if valid and not a known bad-image service
 *   2. imageUrl     — Wikimedia primary (manually reviewed)
 *
 * When the array is exhausted (or empty), Country.jsx renders the
 * .country-hero--placeholder div with a continent-themed CSS gradient.
 * This is always preferable to showing a random/unrelated photo.
 */
export function getCountryHeroUrls(slug, supabaseUrl = null) {
  const urls = []

  // 1. Supabase URL — skip if invalid or a known bad service
  if (isValidImageUrl(supabaseUrl)) urls.push(supabaseUrl)

  // 2. Wikimedia primary (no Picsum altImageUrl — removed to prevent wrong images)
  const entry = COUNTRY_HERO_IMAGES[slug]
  if (entry) {
    if (typeof entry === 'string') {
      if (isValidImageUrl(entry)) urls.push(entry)
    } else {
      if (isValidImageUrl(entry.imageUrl)) urls.push(entry.imageUrl)
    }
  }

  // No Picsum / random-image fallbacks.
  // If all URLs fail → caller shows CSS continent placeholder (always correct).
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
