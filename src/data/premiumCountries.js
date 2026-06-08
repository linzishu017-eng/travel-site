/**
 * Phase 25H: Premium Country Showcase
 *
 * Tier 1 countries for portfolio / GitHub presentation quality assurance.
 * Each entry describes the expected hero theme and the attraction slugs that
 * must have either a verified Wikimedia image or a correct category placeholder.
 *
 * Used by:
 *   - src/utils/showcaseValidation.js  (validation runner)
 *   - src/pages/ShowcaseCheck.jsx       (dev checklist UI)
 */

export const PREMIUM_COUNTRIES = [
  // ── Asia ─────────────────────────────────────────────────────────────────
  {
    slug: 'china',
    name: 'China',
    priority: 1,
    expectedHeroTheme: 'Great Wall of China',
    requiredAttractions: [
      'forbidden-city',
      'great-wall-of-china-badaling',
      'the-great-wall',
      'terracotta-army',
      'the-bund',
      'li-river-guilin',
      'west-lake',
    ],
  },
  {
    slug: 'japan',
    name: 'Japan',
    priority: 1,
    expectedHeroTheme: 'Mount Fuji',
    requiredAttractions: [
      'mount-fuji',
      'fushimi-inari-shrine',
      'senso-ji-temple',
      'arashiyama-bamboo-grove',
      'hiroshima-peace-memorial-park',
    ],
  },
  {
    slug: 'south-korea',
    name: 'South Korea',
    priority: 1,
    expectedHeroTheme: 'Gyeongbokgung Palace',
    requiredAttractions: [
      'gyeongbokgung-palace',
      'bukchon-hanok-village',
      'jeju-island',
      'n-seoul-tower',
    ],
  },
  {
    slug: 'thailand',
    name: 'Thailand',
    priority: 1,
    expectedHeroTheme: 'Wat Phra Kaew / Grand Palace',
    requiredAttractions: [
      'grand-palace-bangkok',
      'wat-phra-kaew',
      'wat-pho',
      'phi-phi-islands',
      'chiang-mai-temples',
    ],
  },
  {
    slug: 'singapore',
    name: 'Singapore',
    priority: 1,
    expectedHeroTheme: 'Marina Bay Sands',
    requiredAttractions: [
      'marina-bay-sands',
      'gardens-by-the-bay',
      'sentosa-island',
    ],
  },
  {
    slug: 'malaysia',
    name: 'Malaysia',
    priority: 1,
    expectedHeroTheme: 'Petronas Twin Towers',
    requiredAttractions: [
      'petronas-twin-towers',
      'batu-caves',
      'langkawi',
      'penang-george-town',
    ],
  },
  {
    slug: 'indonesia',
    name: 'Indonesia',
    priority: 1,
    expectedHeroTheme: 'Borobudur Temple',
    requiredAttractions: [
      'borobudur',
      'bali-rice-terraces',
      'komodo-national-park',
      'mount-bromo',
    ],
  },
  {
    slug: 'vietnam',
    name: 'Vietnam',
    priority: 1,
    expectedHeroTheme: 'Ha Long Bay',
    requiredAttractions: [
      'ha-long-bay',
      'hoi-an-ancient-town',
      'hue-imperial-city',
      'sapa',
      'phong-nha-cave',
    ],
  },
  {
    slug: 'philippines',
    name: 'Philippines',
    priority: 1,
    expectedHeroTheme: 'Chocolate Hills',
    requiredAttractions: [
      'chocolate-hills',
      'white-beach-boracay',
      'rice-terraces-banaue',
      'intramuros',
    ],
  },
  {
    slug: 'india',
    name: 'India',
    priority: 1,
    expectedHeroTheme: 'Taj Mahal',
    requiredAttractions: [
      'taj-mahal',
      'red-fort',
      'amber-fort',
      'kerala-backwaters',
      'varanasi-ghats',
    ],
  },

  // ── Europe ────────────────────────────────────────────────────────────────
  {
    slug: 'united-kingdom',
    name: 'United Kingdom',
    priority: 1,
    expectedHeroTheme: 'Palace of Westminster',
    requiredAttractions: [
      'big-ben',
      'big-ben-palace-of-westminster',
      'tower-of-london',
      'stonehenge',
      'edinburgh-castle',
      'giants-causeway',
      'loch-ness',
    ],
  },
  {
    slug: 'france',
    name: 'France',
    priority: 1,
    expectedHeroTheme: 'Eiffel Tower',
    requiredAttractions: [
      'eiffel-tower',
      'louvre-museum',
      'mont-saint-michel',
      'palace-of-versailles',
      'french-riviera',
    ],
  },
  {
    slug: 'germany',
    name: 'Germany',
    priority: 1,
    expectedHeroTheme: 'Neuschwanstein Castle',
    requiredAttractions: [
      'neuschwanstein-castle',
      'cologne-cathedral',
      'berlin-wall-memorial',
      'heidelberg-castle',
      'black-forest',
    ],
  },
  {
    slug: 'italy',
    name: 'Italy',
    priority: 1,
    expectedHeroTheme: 'Colosseum',
    requiredAttractions: [
      'colosseum',
      'venice-canals',
      'leaning-tower-of-pisa',
      'vatican-city',
      'amalfi-coast',
      'pompeii',
    ],
  },
  {
    slug: 'spain',
    name: 'Spain',
    priority: 1,
    expectedHeroTheme: 'Sagrada Família',
    requiredAttractions: [
      'sagrada-familia',
      'alhambra-palace',
      'park-guell',
      'ibiza',
      'prado-museum',
    ],
  },
  {
    slug: 'portugal',
    name: 'Portugal',
    priority: 1,
    expectedHeroTheme: 'Pena Palace / Sintra',
    requiredAttractions: [
      'belem-tower',
      'sintra-palaces',
      'porto-ribeira',
      'algarve',
    ],
  },
  {
    slug: 'netherlands',
    name: 'Netherlands',
    priority: 1,
    expectedHeroTheme: 'Amsterdam Canals',
    requiredAttractions: [
      'anne-frank-house',
      'van-gogh-museum',
      'keukenhof-gardens',
      'windmills-kinderdijk',
    ],
  },
  {
    slug: 'switzerland',
    name: 'Switzerland',
    priority: 1,
    expectedHeroTheme: 'Matterhorn',
    requiredAttractions: [
      'matterhorn',
      'lake-geneva',
      'jungfraujoch',
      'rhine-falls',
    ],
  },
  {
    slug: 'austria',
    name: 'Austria',
    priority: 1,
    expectedHeroTheme: 'Schönbrunn Palace',
    requiredAttractions: [
      'schoenbrunn-palace',
      'vienna-opera-house',
      'salzburg-old-town',
      'hofburg-palace',
    ],
  },
  {
    slug: 'greece',
    name: 'Greece',
    priority: 1,
    expectedHeroTheme: 'Santorini / Acropolis',
    requiredAttractions: [
      'acropolis-of-athens',
      'santorini-caldera',
      'delphi',
      'meteora',
    ],
  },

  // ── Americas ──────────────────────────────────────────────────────────────
  {
    slug: 'united-states',
    name: 'United States',
    priority: 1,
    expectedHeroTheme: 'Grand Canyon',
    requiredAttractions: [
      'grand-canyon',
      'statue-of-liberty',
      'golden-gate-bridge',
      'yellowstone-national-park',
      'times-square',
    ],
  },
  {
    slug: 'canada',
    name: 'Canada',
    priority: 1,
    expectedHeroTheme: 'Niagara Falls',
    requiredAttractions: [
      'niagara-falls-canada',
      'banff-national-park',
      'old-quebec-city',
    ],
  },
  {
    slug: 'mexico',
    name: 'Mexico',
    priority: 1,
    expectedHeroTheme: 'Chichén Itzá',
    requiredAttractions: [
      'chichen-itza',
      'teotihuacan',
      'tulum-ruins',
      'cenotes-yucatan',
    ],
  },
  {
    slug: 'brazil',
    name: 'Brazil',
    priority: 1,
    expectedHeroTheme: 'Christ the Redeemer',
    requiredAttractions: [
      'christ-the-redeemer',
      'iguazu-falls',
      'amazon-rainforest',
      'copacabana-beach',
    ],
  },
  {
    slug: 'peru',
    name: 'Peru',
    priority: 1,
    expectedHeroTheme: 'Machu Picchu',
    requiredAttractions: [
      'machu-picchu',
      'nazca-lines',
      'lake-titicaca',
      'cusco',
    ],
  },

  // ── Oceania ───────────────────────────────────────────────────────────────
  {
    slug: 'australia',
    name: 'Australia',
    priority: 1,
    expectedHeroTheme: 'Sydney Opera House',
    requiredAttractions: [
      'sydney-opera-house',
      'bondi-beach',
      'great-barrier-reef',
      'uluru-ayers-rock',
      'daintree-rainforest',
    ],
  },
  {
    slug: 'new-zealand',
    name: 'New Zealand',
    priority: 1,
    expectedHeroTheme: 'Fiordland / Milford Sound',
    requiredAttractions: [
      'milford-sound',
      'tongariro-national-park',
      'bay-of-islands',
      'waitomo-caves',
    ],
  },

  // ── Middle East & Africa ──────────────────────────────────────────────────
  {
    slug: 'turkey',
    name: 'Turkey',
    priority: 1,
    expectedHeroTheme: 'Blue Mosque',
    requiredAttractions: [
      'hagia-sophia',
      'blue-mosque-istanbul',
      'cappadocia',
      'ephesus',
      'pamukkale',
    ],
  },
  {
    slug: 'uae',
    name: 'United Arab Emirates',
    priority: 1,
    expectedHeroTheme: 'Burj Khalifa',
    requiredAttractions: [
      'burj-khalifa',
      'burj-al-arab',
      'palm-jumeirah',
      'desert-safari-dubai',
    ],
  },
  {
    slug: 'egypt',
    name: 'Egypt',
    priority: 1,
    expectedHeroTheme: 'Pyramids & Sphinx of Giza',
    requiredAttractions: [
      'great-pyramids-giza',
      'sphinx-of-giza',
      'karnak-temple',
      'abu-simbel',
      'valley-of-the-kings',
    ],
  },
  {
    slug: 'morocco',
    name: 'Morocco',
    priority: 1,
    expectedHeroTheme: 'Jemaa el-Fna Square',
    requiredAttractions: [
      'jemaa-el-fna',
      'hassan-ii-mosque',
      'fes-medina',
      'sahara-desert-merzouga',
      'marrakech-souks',
    ],
  },
  {
    slug: 'south-africa',
    name: 'South Africa',
    priority: 1,
    expectedHeroTheme: 'Table Mountain',
    requiredAttractions: [
      'table-mountain',
      'cape-of-good-hope',
      'kruger-national-park',
      'robben-island',
    ],
  },
]

/** Fast Set lookup: is this slug a Tier 1 premium country? */
export const PREMIUM_COUNTRY_SLUGS = new Set(PREMIUM_COUNTRIES.map((c) => c.slug))
