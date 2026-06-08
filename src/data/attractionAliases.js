// ─── Attraction Aliases ───────────────────────────────────────────────────────
//
// Maps a CANONICAL slug → array of ALIAS slugs.
//
// The canonical slug identifies the PREFERRED record to show in public-facing
// lists (Country page, Featured Attractions, Route Planner, AI Planner, Search).
// Alias slugs will be hidden when the canonical record is present in the same
// country's attraction list.
//
// Rules:
//   • Add a canonical entry when two+ records represent the same real-world place.
//   • The canonical slug should match the curated dataset slug where possible.
//   • Aliases are NOT deleted from the database – they are only hidden in the UI.
//   • Admin still shows all records (including aliases) so staff can review them.
//
// When to add an alias:
//   • Same attraction imported twice with different names ("The Eiffel Tower" vs
//     "Eiffel Tower").
//   • Section name vs full name ("Badaling Great Wall" vs "Great Wall of China
//     (Badaling)").
//   • Parenthetical variants ("Colosseum (Rome)" vs "Colosseum").

export const ATTRACTION_ALIASES = {

  // ── China ────────────────────────────────────────────────────────────────────
  // Canonical: great-wall-badaling  ("Great Wall of China (Badaling)")
  'great-wall-badaling': [
    'the-great-wall',
    'great-wall',
    'great-wall-of-china',
    'great-wall-china',
    'badaling-great-wall',
    'great-wall-badaling-section',
    'great-wall-of-china-badaling',
  ],

  // Canonical: forbidden-city  ("Forbidden City")
  'forbidden-city': [
    'the-forbidden-city',
    'forbidden-city-beijing',
    'palace-museum',
    'gugong',
  ],

  // Canonical: terracotta-army  ("Terracotta Army")
  'terracotta-army': [
    'terracotta-warriors',
    'terracotta-warriors-and-horses',
    'mausoleum-of-qin-shi-huang',
    'xian-terracotta-army',
  ],

  // ── Japan ────────────────────────────────────────────────────────────────────
  // Canonical: mount-fuji
  'mount-fuji': [
    'mt-fuji',
    'fuji-san',
    'fujisan',
    'fuji-mountain',
  ],

  // Canonical: fushimi-inari-shrine
  'fushimi-inari-shrine': [
    'fushimi-inari',
    'fushimi-inari-taisha',
    'inari-shrine-kyoto',
  ],

  // ── France ───────────────────────────────────────────────────────────────────
  // Canonical: eiffel-tower
  'eiffel-tower': [
    'the-eiffel-tower',
    'eiffel-tower-paris',
    'tour-eiffel',
    'la-tour-eiffel',
  ],

  // Canonical: louvre-museum
  'louvre-museum': [
    'the-louvre',
    'louvre',
    'musee-du-louvre',
    'louvre-paris',
  ],

  // ── Italy ────────────────────────────────────────────────────────────────────
  // Canonical: colosseum-rome
  'colosseum-rome': [
    'colosseum',
    'the-colosseum',
    'coliseum',
    'coliseum-rome',
    'flavian-amphitheatre',
  ],

  // Canonical: pompeii
  'pompeii': [
    'ruins-of-pompeii',
    'pompeii-ruins',
    'ancient-pompeii',
  ],

  // ── India ────────────────────────────────────────────────────────────────────
  // Canonical: taj-mahal
  'taj-mahal': [
    'the-taj-mahal',
    'taj-mahal-agra',
  ],

  // ── Egypt ────────────────────────────────────────────────────────────────────
  // Canonical: pyramids-of-giza  (likely slug for the Giza complex)
  'pyramids-of-giza': [
    'giza-pyramids',
    'the-pyramids',
    'great-pyramid-of-giza',
    'great-pyramid',
    'giza-pyramid-complex',
    'pyramids-giza',
  ],

  // ── United States ────────────────────────────────────────────────────────────
  // Canonical: grand-canyon
  'grand-canyon': [
    'the-grand-canyon',
    'grand-canyon-national-park',
  ],

  // Canonical: statue-of-liberty
  'statue-of-liberty': [
    'the-statue-of-liberty',
    'lady-liberty',
    'statue-of-liberty-new-york',
  ],

  // ── Brazil ───────────────────────────────────────────────────────────────────
  // Canonical: christ-the-redeemer
  'christ-the-redeemer': [
    'cristo-redentor',
    'christ-redeemer',
    'christ-redeemer-rio',
    'christ-the-redeemer-rio',
  ],

  // ── Peru ─────────────────────────────────────────────────────────────────────
  // Canonical: machu-picchu
  'machu-picchu': [
    'machu-pichu',
    'machu-picchu-ruins',
    'inca-citadel-machu-picchu',
  ],

  // ── UAE ──────────────────────────────────────────────────────────────────────
  // Canonical: burj-khalifa
  'burj-khalifa': [
    'the-burj-khalifa',
    'burj-khalifa-tower',
    'dubai-burj-khalifa',
  ],

  // ── Australia ────────────────────────────────────────────────────────────────
  // Canonical: sydney-opera-house
  'sydney-opera-house': [
    'the-sydney-opera-house',
    'opera-house-sydney',
  ],

  // Canonical: great-barrier-reef
  'great-barrier-reef': [
    'the-great-barrier-reef',
  ],

  // ── Indonesia ────────────────────────────────────────────────────────────────
  // Canonical: borobudur-temple
  'borobudur-temple': [
    'borobudur',
    'borobudur-temple-compound',
    'candi-borobudur',
  ],
}

// ─── Reverse index ─────────────────────────────────────────────────────────────
// Built automatically: alias slug → canonical slug.
// e.g. ALIAS_TO_CANONICAL['the-great-wall'] === 'great-wall-badaling'

export const ALIAS_TO_CANONICAL = Object.fromEntries(
  Object.entries(ATTRACTION_ALIASES).flatMap(([canonical, aliases]) =>
    aliases.map((alias) => [alias, canonical]),
  ),
)
