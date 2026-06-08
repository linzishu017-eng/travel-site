/**
 * Fallback images for attraction cards on the Country page.
 *
 * Design rules:
 *   - imageUrl: Wikimedia Commons Special:Redirect (primary, landmark-specific,
 *               manually verified to exist on Commons)
 *   - category: used to render a styled placeholder when no image is available
 *   - No random stock-image fallbacks (Picsum, Unsplash, etc.)
 *   - Country hero image is NOT used as a default for attraction cards — it
 *     causes every attraction in a country to look identical.
 *
 * getAttractionCardUrls() priority:
 *   0. LOCAL_ATTRACTION_IMAGES[slug] — local /public file (highest priority)
 *   1. attraction.imageUrl (Supabase) — only if valid (not empty/placeholder/
 *      source.unsplash.com)
 *   2. ATTRACTION_IMAGE_FALLBACKS[slug].imageUrl — Wikimedia Commons
 *   3. null → caller renders a category-based CSS placeholder
 *
 * Country hero MAY be included only when entry.countryHeroFallbackAllowed === true.
 * No current entry uses this flag; it exists for future opt-in use.
 *
 * Note: width=1000 is used for card thumbnails (vs 1200 for full heroes).
 */

import { LOCAL_ATTRACTION_IMAGES } from './localShowcaseImages'

// ── Internal helpers ──────────────────────────────────────────────────────────

function wiki(filename, width = 1000) {
  return (
    'https://commons.wikimedia.org/w/index.php?title=Special:Redirect/file/' +
    encodeURIComponent(filename) +
    '&width=' +
    width
  )
}

function isValidAttractionImageUrl(url) {
  if (!url || typeof url !== 'string') return false
  const lower = url.toLowerCase().trim()
  if (!lower.startsWith('http')) return false
  if (lower.includes('example.com')) return false
  if (lower.includes('placeholder')) return false
  if (lower.includes('source.unsplash.com')) return false
  return true
}

// ── Category derivation ───────────────────────────────────────────────────────

/**
 * Derives a rough category from a slug when no explicit entry exists.
 * Returns one of the PLACEHOLDER_CATEGORY keys.
 */
function deriveCategoryFromSlug(slug) {
  if (!slug) return 'general'
  const s = slug.toLowerCase()
  if (/beach|coast|bay|cove|surf/.test(s))                                             return 'beach'
  if (/rainforest|forest|jungle|reef|lake|river|park|falls|waterfall|nature/.test(s)) return 'nature'
  if (/mountain|volcano|peak|hill|canyon|cliff/.test(s))                              return 'mountain'
  if (/desert|outback|dune/.test(s))                                                  return 'desert'
  if (/castle|fortress|fort/.test(s))                                                 return 'castle'
  if (/palace/.test(s))                                                               return 'palace'
  if (/museum|gallery/.test(s))                                                       return 'museum'
  if (/temple|shrine|cathedral|church|mosque|monument|memorial/.test(s))              return 'historic'
  if (/city|town|street|market|square|bridge/.test(s))                                return 'urban'
  return 'general'
}

// ── Fallback dataset ──────────────────────────────────────────────────────────

/**
 * Keys are attraction slugs.
 * All Wikimedia filenames in this dataset have been manually verified to exist.
 * category: used for styled placeholder rendering when imageUrl fails or is absent.
 * countryHeroFallbackAllowed: opt-in flag; omit (or false) to keep country hero out.
 */
export const ATTRACTION_IMAGE_FALLBACKS = {

  // ── China ──────────────────────────────────────────────────────────────────
  'forbidden-city': {
    imageUrl:       wiki('Beijing_China_Forbidden-City-02.jpg'),
    category:       'palace',
    objectPosition: 'center 40%',
  },
  'great-wall-of-china-badaling': {
    imageUrl:       wiki('The_Great_Wall_of_China_at_Jinshanling-edit.jpg'),
    category:       'historic',
    objectPosition: 'center 50%',
  },
  'the-great-wall': {
    imageUrl:       wiki('The_Great_Wall_of_China_at_Jinshanling-edit.jpg'),
    category:       'historic',
    objectPosition: 'center 50%',
  },
  'li-river-guilin': {
    imageUrl:       wiki('1_li_jiang_guilin_yangshuo_2011.jpg'),
    category:       'nature',
    objectPosition: 'center 55%',
  },
  'terracotta-army': {
    imageUrl:       wiki('Terracotta_Army,_View_of_Pit_1.jpg'),
    category:       'museum',
    objectPosition: 'center 45%',
  },
  'the-bund': {
    imageUrl:       'https://commons.wikimedia.org/wiki/Special:FilePath/The_Bund%2C_Shanghai.jpg',
    category:       'urban',
    objectPosition: 'center 50%',
  },
  'west-lake': {
    imageUrl:       wiki('West_Lake_Hangzhou.jpg'),
    category:       'nature',
    objectPosition: 'center 50%',
  },
  'temple-of-heaven': {
    imageUrl:       'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Temple_of_Heaven%2C_Beijing%2C_China.jpg/1024px-Temple_of_Heaven%2C_Beijing%2C_China.jpg',
    category:       'historic',
    objectPosition: 'center 40%',
  },
  // Canonical slug (deduplication surfaces this; aliases above are hidden when this is present)
  'great-wall-badaling': {
    imageUrl:       wiki('The_Great_Wall_of_China_at_Jinshanling-edit.jpg'),
    category:       'historic',
    objectPosition: 'center 50%',
  },
  // Common DB slug variants for The Bund and West Lake
  'bund':               { imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/The_Bund%2C_Shanghai.jpg', category: 'urban',  objectPosition: 'center 50%' },
  'waitan':             { imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/The_Bund%2C_Shanghai.jpg', category: 'urban',  objectPosition: 'center 50%' },
  'shanghai-bund':      { imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/The_Bund%2C_Shanghai.jpg', category: 'urban',  objectPosition: 'center 50%' },
  'xihu':               { imageUrl: wiki('West_Lake_Hangzhou.jpg'),  category: 'nature',  objectPosition: 'center 50%' },
  'west-lake-hangzhou': { imageUrl: wiki('West_Lake_Hangzhou.jpg'),  category: 'nature',  objectPosition: 'center 50%' },

  // ── Japan ──────────────────────────────────────────────────────────────────
  'mount-fuji': {
    imageUrl:       wiki('Mt._Fuji_(5334430699).jpg'),
    category:       'mountain',
    objectPosition: 'center 40%',
  },
  'fushimi-inari-shrine': {
    imageUrl:       wiki('Fushimi_Inari-taisha.jpg'),
    category:       'historic',
    objectPosition: 'center 50%',
  },

  // ── France ─────────────────────────────────────────────────────────────────
  'eiffel-tower': {
    imageUrl:       wiki('Eiffel_tower_paris.jpg'),
    category:       'historic',
    objectPosition: 'center 30%',
  },

  // ── India ──────────────────────────────────────────────────────────────────
  'taj-mahal': {
    imageUrl:       wiki('Taj_Mahal_in_March_2004.jpg'),
    category:       'historic',
    objectPosition: 'center 40%',
  },

  // ── Italy ──────────────────────────────────────────────────────────────────
  'colosseum': {
    imageUrl:       wiki('Colosseum_in_Rome-April_2007-1-_copie_2B.jpg'),
    category:       'historic',
    objectPosition: 'center 45%',
  },
  // Canonical slug (alias 'colosseum' is hidden when this is present)
  'colosseum-rome': {
    imageUrl:       wiki('Colosseum_in_Rome-April_2007-1-_copie_2B.jpg'),
    category:       'historic',
    objectPosition: 'center 45%',
  },

  // ── Australia ──────────────────────────────────────────────────────────────
  'sydney-opera-house': {
    imageUrl:       wiki('Sydney_Opera_House_HDR.jpg'),
    category:       'historic',
    objectPosition: 'center 45%',
  },
  'bondi-beach':        { category: 'beach',   objectPosition: 'center 60%' },
  'daintree-rainforest':{ category: 'nature',  objectPosition: 'center 50%' },
  'great-barrier-reef': { category: 'nature',  objectPosition: 'center 50%' },
  'uluru-ayers-rock':   { category: 'desert',  objectPosition: 'center 50%' },

  // ── United Kingdom ─────────────────────────────────────────────────────────
  'big-ben': {
    imageUrl:       wiki('Big_Ben_Elizabeth_Tower_London_2023_01.jpg'),
    category:       'historic',
    objectPosition: 'center 30%',
  },
  'big-ben-palace-of-westminster': {
    imageUrl:       wiki('Big_Ben_Elizabeth_Tower_London_2023_01.jpg'),
    category:       'historic',
    objectPosition: 'center 30%',
  },
  'edinburgh-castle': { category: 'castle',  objectPosition: 'center 40%' },
  'giants-causeway':  { category: 'nature',  objectPosition: 'center 50%' },
  'loch-ness':        { category: 'nature',  objectPosition: 'center 50%' },
  'stonehenge':       { category: 'historic',objectPosition: 'center 45%' },
  'tower-of-london':  { category: 'castle',  objectPosition: 'center 45%' },
  'buckingham-palace':  { category: 'palace',  objectPosition: 'center 40%' },
  'british-museum':     { category: 'museum',  objectPosition: 'center 45%' },
  'windsor-castle':     { category: 'castle',  objectPosition: 'center 40%' },
  'lake-district':      { category: 'nature',  objectPosition: 'center 50%' },
  'tower-bridge':       { category: 'urban',   objectPosition: 'center 45%' },
  'london-eye':         { category: 'urban',   objectPosition: 'center 45%' },
  'bath-roman-baths':   { category: 'historic',objectPosition: 'center 45%' },
  'york-minster':       { category: 'historic',objectPosition: 'center 35%' },

  // ── Japan additions ────────────────────────────────────────────────────────
  'senso-ji-temple':            { category: 'historic',objectPosition: 'center 40%' },
  'sensoji-temple':             { category: 'historic',objectPosition: 'center 40%' },
  'asakusa-senso-ji':           { category: 'historic',objectPosition: 'center 40%' },
  'arashiyama-bamboo-grove':    { category: 'nature',  objectPosition: 'center 50%' },
  'hiroshima-peace-memorial-park': { category: 'historic',objectPosition: 'center 45%' },
  'hiroshima-peace-memorial':   { category: 'historic',objectPosition: 'center 45%' },
  'himeji-castle':              { category: 'castle',  objectPosition: 'center 40%' },
  'dotonbori':                  { category: 'urban',   objectPosition: 'center 50%' },
  'nara-deer-park':             { category: 'nature',  objectPosition: 'center 50%' },
  'shibuya-crossing':           { category: 'urban',   objectPosition: 'center 50%' },
  'osaka-castle':               { category: 'castle',  objectPosition: 'center 40%' },
  'itsukushima-shrine':         { category: 'historic',objectPosition: 'center 40%' },
  'kyoto-imperial-palace':      { category: 'palace',  objectPosition: 'center 40%' },
  'golden-pavilion-kinkakuji':  { category: 'historic',objectPosition: 'center 45%' },

  // ── South Korea ────────────────────────────────────────────────────────────
  'gyeongbokgung-palace': {
    imageUrl:       wiki('Gyeongbokgung_Palace_Geunjeongjeon.jpg'),
    category:       'palace',
    objectPosition: 'center 35%',
  },
  'bukchon-hanok-village':  { category: 'historic',objectPosition: 'center 45%' },
  'jeju-island':            { category: 'nature',  objectPosition: 'center 50%' },
  'n-seoul-tower':          { category: 'urban',   objectPosition: 'center 40%' },
  'namsan-tower':           { category: 'urban',   objectPosition: 'center 40%' },
  'demilitarized-zone':     { category: 'historic',objectPosition: 'center 50%' },
  'changdeokgung-palace':   { category: 'palace',  objectPosition: 'center 40%' },

  // ── Thailand ───────────────────────────────────────────────────────────────
  'grand-palace-bangkok': {
    imageUrl:       wiki('Wat_Phra_Kaew,_Bangkok,_Thailand.jpg'),
    category:       'palace',
    objectPosition: 'center 40%',
  },
  'wat-phra-kaew': {
    imageUrl:       wiki('Wat_Phra_Kaew,_Bangkok,_Thailand.jpg'),
    category:       'historic',
    objectPosition: 'center 40%',
  },
  'wat-pho':                    { category: 'historic',objectPosition: 'center 45%' },
  'phi-phi-islands':            { category: 'beach',   objectPosition: 'center 55%' },
  'chiang-mai-temples':         { category: 'historic',objectPosition: 'center 45%' },
  'elephant-nature-park':       { category: 'nature',  objectPosition: 'center 50%' },
  'sukhothai-historical-park':  { category: 'historic',objectPosition: 'center 45%' },
  'phuket-beaches':             { category: 'beach',   objectPosition: 'center 60%' },
  'ayutthaya-historical-park':  { category: 'historic',objectPosition: 'center 45%' },
  'khao-sok-national-park':     { category: 'nature',  objectPosition: 'center 50%' },

  // ── Singapore ──────────────────────────────────────────────────────────────
  'marina-bay-sands': {
    imageUrl:       wiki('Marina_Bay_Sands_in_the_evening_-_20101120.jpg'),
    category:       'urban',
    objectPosition: 'center 45%',
  },
  'gardens-by-the-bay':         { category: 'nature',  objectPosition: 'center 45%' },
  'sentosa-island':             { category: 'beach',   objectPosition: 'center 55%' },
  'chinatown-singapore':        { category: 'urban',   objectPosition: 'center 50%' },
  'singapore-botanic-gardens':  { category: 'nature',  objectPosition: 'center 50%' },

  // ── Malaysia ───────────────────────────────────────────────────────────────
  'petronas-twin-towers': {
    imageUrl:       wiki('Petronas_Towers_in_Kuala_Lumpur.jpg'),
    category:       'urban',
    objectPosition: 'center 30%',
  },
  'batu-caves':         { category: 'historic',objectPosition: 'center 35%' },
  'langkawi':           { category: 'beach',   objectPosition: 'center 55%' },
  'penang-george-town': { category: 'historic',objectPosition: 'center 50%' },
  'kinabalu-park':      { category: 'nature',  objectPosition: 'center 50%' },
  'cameron-highlands':  { category: 'nature',  objectPosition: 'center 50%' },

  // ── Indonesia ──────────────────────────────────────────────────────────────
  'borobudur': {
    imageUrl:       wiki('Borobudur-temple-indonesia.jpg'),
    category:       'historic',
    objectPosition: 'center 40%',
  },
  // Canonical slug (aliases 'borobudur' etc. hidden when this is present)
  'borobudur-temple': {
    imageUrl:       wiki('Borobudur-temple-indonesia.jpg'),
    category:       'historic',
    objectPosition: 'center 40%',
  },
  'bali-rice-terraces':   { category: 'nature',  objectPosition: 'center 50%' },
  'komodo-national-park': { category: 'nature',  objectPosition: 'center 50%' },
  'mount-bromo':          { category: 'mountain',objectPosition: 'center 40%' },
  'prambanan-temple':     { category: 'historic',objectPosition: 'center 40%' },
  'bali-temples':         { category: 'historic',objectPosition: 'center 45%' },
  'lombok':               { category: 'beach',   objectPosition: 'center 55%' },
  'tegallalang-rice-terraces': { category: 'nature', objectPosition: 'center 50%' },

  // ── Vietnam ────────────────────────────────────────────────────────────────
  'ha-long-bay': {
    imageUrl:       wiki('Ha_Long_Bay,_Vietnam.jpg'),
    category:       'nature',
    objectPosition: 'center 50%',
  },
  'hoi-an-ancient-town':  { category: 'historic',objectPosition: 'center 50%' },
  'hue-imperial-city':    { category: 'historic',objectPosition: 'center 45%' },
  'sapa':                 { category: 'mountain',objectPosition: 'center 45%' },
  'phong-nha-cave':       { category: 'nature',  objectPosition: 'center 50%' },
  'mekong-delta':         { category: 'nature',  objectPosition: 'center 50%' },
  'hoan-kiem-lake':       { category: 'nature',  objectPosition: 'center 50%' },
  'mui-ne':               { category: 'beach',   objectPosition: 'center 60%' },

  // ── Philippines ────────────────────────────────────────────────────────────
  'chocolate-hills': {
    imageUrl:       wiki('Chocolate_Hills_Bohol.jpg'),
    category:       'nature',
    objectPosition: 'center 45%',
  },
  'white-beach-boracay':    { category: 'beach',   objectPosition: 'center 60%' },
  'rice-terraces-banaue':   { category: 'nature',  objectPosition: 'center 50%' },
  'intramuros':             { category: 'historic',objectPosition: 'center 45%' },
  'tubbataha-reef':         { category: 'nature',  objectPosition: 'center 50%' },
  'mayon-volcano':          { category: 'mountain',objectPosition: 'center 35%' },
  'palawan':                { category: 'beach',   objectPosition: 'center 55%' },
  'underground-river-palawan': { category: 'nature', objectPosition: 'center 50%' },

  // ── India additions ────────────────────────────────────────────────────────
  'red-fort':           { category: 'historic',objectPosition: 'center 40%' },
  'jaipur-city-palace': { category: 'palace',  objectPosition: 'center 40%' },
  'amber-fort':         { category: 'castle',  objectPosition: 'center 40%' },
  'kerala-backwaters':  { category: 'nature',  objectPosition: 'center 55%' },
  'varanasi-ghats':     { category: 'historic',objectPosition: 'center 50%' },
  'qutub-minar':        { category: 'historic',objectPosition: 'center 35%' },
  'goa-beaches':        { category: 'beach',   objectPosition: 'center 60%' },
  'ajanta-caves':       { category: 'historic',objectPosition: 'center 45%' },
  'ellora-caves':       { category: 'historic',objectPosition: 'center 45%' },
  'hampi':              { category: 'historic',objectPosition: 'center 45%' },

  // ── France additions ───────────────────────────────────────────────────────
  'louvre-museum':       { category: 'museum',  objectPosition: 'center 40%' },
  'mont-saint-michel':   { category: 'historic',objectPosition: 'center 40%' },
  'palace-of-versailles':{ category: 'palace',  objectPosition: 'center 45%' },
  'french-riviera':      { category: 'beach',   objectPosition: 'center 55%' },
  'sacre-coeur-basilica':{ category: 'historic',objectPosition: 'center 35%' },
  'arc-de-triomphe':     { category: 'historic',objectPosition: 'center 40%' },
  'notre-dame-cathedral':{ category: 'historic',objectPosition: 'center 35%' },
  'chateau-de-chambord': { category: 'palace',  objectPosition: 'center 40%' },
  'pont-du-gard':        { category: 'historic',objectPosition: 'center 45%' },

  // ── Germany ────────────────────────────────────────────────────────────────
  'neuschwanstein-castle': {
    imageUrl:       wiki('Neuschwanstein_Castle_SW_view.jpg'),
    category:       'castle',
    objectPosition: 'center 35%',
  },
  'cologne-cathedral':        { category: 'historic',objectPosition: 'center 35%' },
  'berlin-wall-memorial':     { category: 'historic',objectPosition: 'center 50%' },
  'heidelberg-castle':        { category: 'castle',  objectPosition: 'center 40%' },
  'black-forest':             { category: 'nature',  objectPosition: 'center 50%' },
  'bavarian-alps':            { category: 'mountain',objectPosition: 'center 40%' },
  'munich-marienplatz':       { category: 'urban',   objectPosition: 'center 45%' },
  'berlin-brandenburger-tor': { category: 'historic',objectPosition: 'center 45%' },
  'rhine-valley':             { category: 'nature',  objectPosition: 'center 50%' },

  // ── Italy additions ────────────────────────────────────────────────────────
  'venice-canals':        { category: 'urban',   objectPosition: 'center 50%' },
  'leaning-tower-of-pisa':{ category: 'historic',objectPosition: 'center 35%' },
  'vatican-city':         { category: 'historic',objectPosition: 'center 40%' },
  'amalfi-coast':         { category: 'beach',   objectPosition: 'center 50%' },
  'pompeii':              { category: 'historic',objectPosition: 'center 45%' },
  'florence-cathedral':   { category: 'historic',objectPosition: 'center 35%' },
  'trevi-fountain':       { category: 'historic',objectPosition: 'center 45%' },
  'cinque-terre':         { category: 'urban',   objectPosition: 'center 50%' },
  'sistine-chapel':       { category: 'museum',  objectPosition: 'center 45%' },
  'uffizi-gallery':       { category: 'museum',  objectPosition: 'center 45%' },
  'piazza-san-marco':     { category: 'urban',   objectPosition: 'center 50%' },
  'pantheon-rome':        { category: 'historic',objectPosition: 'center 40%' },

  // ── Spain ──────────────────────────────────────────────────────────────────
  'sagrada-familia': {
    imageUrl:       wiki('Sagrada_Família,_Barcelona.jpg'),
    category:       'historic',
    objectPosition: 'center 35%',
  },
  'alhambra-palace':      { category: 'palace',  objectPosition: 'center 40%' },
  'park-guell':           { category: 'historic',objectPosition: 'center 45%' },
  'ibiza':                { category: 'beach',   objectPosition: 'center 60%' },
  'prado-museum':         { category: 'museum',  objectPosition: 'center 45%' },
  'plaza-mayor-madrid':   { category: 'urban',   objectPosition: 'center 50%' },
  'seville-cathedral':    { category: 'historic',objectPosition: 'center 35%' },
  'camino-de-santiago':   { category: 'historic',objectPosition: 'center 50%' },

  // ── Portugal ───────────────────────────────────────────────────────────────
  'belem-tower':   { category: 'historic',objectPosition: 'center 40%' },
  'sintra-palaces':{ category: 'palace',  objectPosition: 'center 40%' },
  'porto-ribeira': { category: 'urban',   objectPosition: 'center 50%' },
  'algarve':       { category: 'beach',   objectPosition: 'center 55%' },
  'lisbon-alfama': { category: 'historic',objectPosition: 'center 50%' },
  'douro-valley':  { category: 'nature',  objectPosition: 'center 50%' },

  // ── Netherlands ────────────────────────────────────────────────────────────
  'anne-frank-house':     { category: 'historic',objectPosition: 'center 45%' },
  'van-gogh-museum':      { category: 'museum',  objectPosition: 'center 45%' },
  'keukenhof-gardens':    { category: 'nature',  objectPosition: 'center 50%' },
  'windmills-kinderdijk': { category: 'historic',objectPosition: 'center 50%' },
  'rijksmuseum':          { category: 'museum',  objectPosition: 'center 45%' },
  'amsterdam-canals':     { category: 'urban',   objectPosition: 'center 50%' },

  // ── Switzerland ────────────────────────────────────────────────────────────
  'matterhorn': {
    imageUrl:       wiki('Matterhorn_from_Domhütte_-_2.jpg'),
    category:       'mountain',
    objectPosition: 'center 35%',
  },
  'lake-geneva':   { category: 'nature',  objectPosition: 'center 50%' },
  'jungfraujoch':  { category: 'mountain',objectPosition: 'center 35%' },
  'rhine-falls':   { category: 'nature',  objectPosition: 'center 50%' },
  'interlaken':    { category: 'mountain',objectPosition: 'center 45%' },
  'zurich':        { category: 'urban',   objectPosition: 'center 50%' },

  // ── Austria ────────────────────────────────────────────────────────────────
  'schoenbrunn-palace': {
    imageUrl:       wiki('Schoenbrunn_front.jpg'),
    category:       'palace',
    objectPosition: 'center 35%',
  },
  'vienna-opera-house': { category: 'historic',objectPosition: 'center 40%' },
  'salzburg-old-town':  { category: 'historic',objectPosition: 'center 45%' },
  'hofburg-palace':     { category: 'palace',  objectPosition: 'center 40%' },
  'hallstatt':          { category: 'nature',  objectPosition: 'center 50%' },
  'innsbruck':          { category: 'urban',   objectPosition: 'center 45%' },

  // ── Greece ─────────────────────────────────────────────────────────────────
  'acropolis-of-athens': { category: 'historic',objectPosition: 'center 40%' },
  'santorini-caldera': {
    imageUrl:       wiki('Oia_village,_Santorini,_Greece.jpg'),
    category:       'nature',
    objectPosition: 'center 45%',
  },
  'delphi':     { category: 'historic',objectPosition: 'center 45%' },
  'meteora':    { category: 'nature',  objectPosition: 'center 40%' },
  'corfu':      { category: 'beach',   objectPosition: 'center 55%' },
  'mykonos':    { category: 'beach',   objectPosition: 'center 55%' },

  // ── United States ──────────────────────────────────────────────────────────
  'grand-canyon': {
    imageUrl:       wiki('Grand_Canyon_South_Rim.jpg'),
    category:       'mountain',
    objectPosition: 'center 45%',
  },
  'statue-of-liberty':         { category: 'historic',objectPosition: 'center 40%' },
  'golden-gate-bridge':        { category: 'urban',   objectPosition: 'center 45%' },
  'yellowstone-national-park': { category: 'nature',  objectPosition: 'center 50%' },
  'times-square':              { category: 'urban',   objectPosition: 'center 50%' },
  'niagara-falls':             { category: 'nature',  objectPosition: 'center 50%' },
  'yosemite-national-park':    { category: 'nature',  objectPosition: 'center 50%' },
  'las-vegas-strip':           { category: 'urban',   objectPosition: 'center 50%' },
  'mount-rushmore':            { category: 'historic',objectPosition: 'center 40%' },
  'central-park':              { category: 'nature',  objectPosition: 'center 50%' },
  'national-mall-dc':          { category: 'historic',objectPosition: 'center 45%' },
  'kennedy-space-center':      { category: 'museum',  objectPosition: 'center 45%' },

  // ── Canada ─────────────────────────────────────────────────────────────────
  'niagara-falls-canada': {
    imageUrl:       wiki('Niagara_Falls,_Ontario.jpg'),
    category:       'nature',
    objectPosition: 'center 50%',
  },
  'banff-national-park':          { category: 'nature',  objectPosition: 'center 45%' },
  'old-quebec-city':              { category: 'historic',objectPosition: 'center 45%' },
  'capilano-suspension-bridge':   { category: 'nature',  objectPosition: 'center 50%' },
  'cn-tower':                     { category: 'urban',   objectPosition: 'center 40%' },
  'jasper-national-park':         { category: 'nature',  objectPosition: 'center 50%' },

  // ── Mexico ─────────────────────────────────────────────────────────────────
  'chichen-itza': {
    imageUrl:       wiki('Chichen_Itza_3.jpg'),
    category:       'historic',
    objectPosition: 'center 40%',
  },
  'teotihuacan':    { category: 'historic',objectPosition: 'center 40%' },
  'tulum-ruins':    { category: 'historic',objectPosition: 'center 45%' },
  'cenotes-yucatan':{ category: 'nature',  objectPosition: 'center 50%' },
  'palenque':       { category: 'historic',objectPosition: 'center 45%' },
  'copper-canyon':  { category: 'mountain',objectPosition: 'center 45%' },

  // ── Brazil ─────────────────────────────────────────────────────────────────
  'christ-the-redeemer': {
    imageUrl:       wiki('Christ_the_Redeemer_-_Cristo_Redentor.jpg'),
    category:       'historic',
    objectPosition: 'center 20%',
  },
  'iguazu-falls':      { category: 'nature',  objectPosition: 'center 50%' },
  'amazon-rainforest': { category: 'nature',  objectPosition: 'center 50%' },
  'copacabana-beach':  { category: 'beach',   objectPosition: 'center 60%' },
  'pantanal':          { category: 'nature',  objectPosition: 'center 50%' },
  'lencois-maranhenses':{ category: 'desert', objectPosition: 'center 50%' },

  // ── Peru ───────────────────────────────────────────────────────────────────
  'machu-picchu': {
    imageUrl:       wiki('Machu_Picchu,_Peru_(2018).jpg'),
    category:       'historic',
    objectPosition: 'center 40%',
  },
  'nazca-lines':  { category: 'historic',objectPosition: 'center 50%' },
  'lake-titicaca':{ category: 'nature',  objectPosition: 'center 50%' },
  'cusco':        { category: 'historic',objectPosition: 'center 45%' },
  'colca-canyon': { category: 'mountain',objectPosition: 'center 45%' },
  'amazon-peru':  { category: 'nature',  objectPosition: 'center 50%' },

  // ── New Zealand ────────────────────────────────────────────────────────────
  'milford-sound': {
    imageUrl:       wiki('Fiordland_National_Park_(New_Zealand).jpg'),
    category:       'nature',
    objectPosition: 'center 50%',
  },
  'tongariro-national-park':{ category: 'mountain',objectPosition: 'center 45%' },
  'bay-of-islands':          { category: 'beach',   objectPosition: 'center 55%' },
  'waitomo-caves':           { category: 'nature',  objectPosition: 'center 50%' },
  'hobbiton':                { category: 'general', objectPosition: 'center 50%' },
  'queenstown':              { category: 'mountain',objectPosition: 'center 45%' },
  'abel-tasman-national-park':{ category: 'nature', objectPosition: 'center 50%' },

  // ── Turkey ─────────────────────────────────────────────────────────────────
  'hagia-sophia':        { category: 'historic',objectPosition: 'center 40%' },
  'blue-mosque-istanbul':{ category: 'historic',objectPosition: 'center 40%' },
  'cappadocia':          { category: 'nature',  objectPosition: 'center 45%' },
  'ephesus':             { category: 'historic',objectPosition: 'center 45%' },
  'pamukkale':           { category: 'nature',  objectPosition: 'center 45%' },
  'grand-bazaar-istanbul':{ category: 'urban',  objectPosition: 'center 50%' },
  'topkapi-palace':      { category: 'palace',  objectPosition: 'center 40%' },

  // ── United Arab Emirates ───────────────────────────────────────────────────
  'burj-khalifa': {
    imageUrl:       wiki('Burj_Khalifa_from_the_5_star_Jumeirah_at_Etihad_Towers.jpg'),
    category:       'urban',
    objectPosition: 'center 30%',
  },
  'burj-al-arab':        { category: 'urban',  objectPosition: 'center 40%' },
  'palm-jumeirah':       { category: 'beach',  objectPosition: 'center 50%' },
  'desert-safari-dubai': { category: 'desert', objectPosition: 'center 50%' },
  'dubai-mall':          { category: 'urban',  objectPosition: 'center 45%' },
  'sheikh-zayed-mosque': { category: 'historic',objectPosition: 'center 40%' },

  // ── Egypt ──────────────────────────────────────────────────────────────────
  'sphinx-of-giza': {
    imageUrl:       wiki('Egypt.Giza.Sphinx.01.jpg'),
    category:       'historic',
    objectPosition: 'center 50%',
  },
  'great-pyramids-giza':{ category: 'historic', objectPosition: 'center 40%' },
  // Canonical slug (aliases like 'giza-pyramids', 'great-pyramid-of-giza' hidden when present)
  'pyramids-of-giza':   { category: 'historic', objectPosition: 'center 40%' },
  'karnak-temple':      { category: 'historic',objectPosition: 'center 45%' },
  'abu-simbel':         { category: 'historic',objectPosition: 'center 45%' },
  'valley-of-the-kings':{ category: 'historic',objectPosition: 'center 45%' },
  'luxor-temple':       { category: 'historic',objectPosition: 'center 45%' },
  'nile-river':         { category: 'nature',  objectPosition: 'center 50%' },

  // ── Morocco ────────────────────────────────────────────────────────────────
  'jemaa-el-fna': {
    imageUrl:       wiki('Place_Jemaa_el-Fna_at_night.jpg'),
    category:       'urban',
    objectPosition: 'center 50%',
  },
  'hassan-ii-mosque':      { category: 'historic',objectPosition: 'center 40%' },
  'fes-medina':            { category: 'historic',objectPosition: 'center 45%' },
  'sahara-desert-merzouga':{ category: 'desert',  objectPosition: 'center 50%' },
  'marrakech-souks':       { category: 'urban',   objectPosition: 'center 50%' },
  'chefchaouen':           { category: 'urban',   objectPosition: 'center 50%' },
  'atlas-mountains':       { category: 'mountain',objectPosition: 'center 45%' },

  // ── South Africa ───────────────────────────────────────────────────────────
  'table-mountain': {
    imageUrl:       wiki('Table_Mountain_Cableway_1.jpg'),
    category:       'mountain',
    objectPosition: 'center 40%',
  },
  'cape-of-good-hope':       { category: 'nature',  objectPosition: 'center 50%' },
  'kruger-national-park':    { category: 'nature',  objectPosition: 'center 50%' },
  'robben-island':           { category: 'historic',objectPosition: 'center 50%' },
  'cape-winelands':          { category: 'nature',  objectPosition: 'center 50%' },
  'boulders-penguin-colony': { category: 'nature',  objectPosition: 'center 55%' },
  'drakensberg-mountains':   { category: 'mountain',objectPosition: 'center 45%' },
}

// ── Exported helpers ──────────────────────────────────────────────────────────

/**
 * Returns an ordered list of image URLs to try for an attraction card.
 * Never includes random stock-image URLs or country hero images by default.
 * Returns an empty array when no verified image is available — the caller
 * should then render a category-based CSS placeholder.
 *
 * @param {object}      attraction    - Normalized attraction object
 * @param {string|null} countryHeroUrl - Ignored unless entry.countryHeroFallbackAllowed
 */
export function getAttractionCardUrls(attraction, countryHeroUrl = null) {
  const slug = attraction?.slug ?? ''
  const name = (attraction?.name ?? '').toLowerCase()
  const urls = []

  // 0. Local /public image — highest priority, overrides Supabase and Wikimedia
  const localPath = LOCAL_ATTRACTION_IMAGES[slug]
  if (localPath) {
    urls.push(localPath)
    return urls          // local image is definitive; skip all other checks
  }

  // 1. Supabase image — only if non-empty and not a deprecated/broken CDN
  if (isValidAttractionImageUrl(attraction?.imageUrl)) {
    urls.push(attraction.imageUrl)
  }

  // 2. Dataset entry: Wikimedia (only entries that have an imageUrl)
  const entry = ATTRACTION_IMAGE_FALLBACKS[slug]
  if (entry?.imageUrl && isValidAttractionImageUrl(entry.imageUrl)) {
    urls.push(entry.imageUrl)
  }

  // 3. Country hero — only when explicitly opted in per entry
  if (entry?.countryHeroFallbackAllowed && isValidAttractionImageUrl(countryHeroUrl)) {
    urls.push(countryHeroUrl)
  }

  // 4. Direct override for The Bund (catches any slug/name variant from Supabase)
  //    Runs before the caller falls back to a category placeholder.
  if (urls.length === 0) {
    const isBund =
      slug.includes('bund') ||
      slug.includes('waitan') ||
      name.includes('bund') ||
      name.includes('waitan')
    if (isBund) {
      urls.push(
        'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Shanghai_skyline_from_the_bund.jpg/1024px-Shanghai_skyline_from_the_bund.jpg',
      )
    }
  }

  // Empty array → caller renders a category placeholder (no random images).
  return urls
}

/**
 * Returns the category string for a slug, used to pick a placeholder style.
 * Falls back to slug-keyword derivation when no dataset entry exists.
 */
export function getAttractionCardCategory(slug) {
  return ATTRACTION_IMAGE_FALLBACKS[slug]?.category ?? deriveCategoryFromSlug(slug)
}

/**
 * Returns the CSS object-position string for a given attraction slug.
 * Falls back to "center center" when no entry exists.
 */
export function getAttractionCardObjectPosition(slug) {
  return ATTRACTION_IMAGE_FALLBACKS[slug]?.objectPosition ?? 'center center'
}
