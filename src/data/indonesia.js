export const indonesiaMockData = {
  id: 'indonesia',
  name: 'Indonesia',
  center: [-2.5489, 118.0149],
  zoom: 5,
  regions: ['Bali', 'Yogyakarta', 'East Java', 'East Nusa Tenggara'],
  attractions: [
    {
      id: 'mount-bromo',
      name: 'Mount Bromo',
      region: 'East Java',
      latitude: -7.9425,
      longitude: 112.953,
      bestTimeToVisit: {
        bestMonths: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
        weatherNotes:
          'Dry season brings clear skies and excellent sunrise visibility at the crater rim.',
        crowdLevel: 'Moderate',
        reason:
          'Clear skies in the dry season make for spectacular sunrise views above the sea of sand.',
      },
      hotels: [
        {
          id: 'lava-view-lodge',
          name: 'Lava View Lodge',
          area: 'Cemoro Lawang',
          priceRange: '$$',
          priceLabel: '$45–80/night',
          rating: 4.6,
          reason:
            'Perched on the crater rim with direct sunrise views — no early jeep ride required.',
          bookingUrl: '#',
        },
        {
          id: 'jiwa-jawa-resort',
          name: 'Jiwa Jawa Resort Bromo',
          area: 'Tosari',
          priceRange: '$$$',
          priceLabel: '$180–320/night',
          rating: 4.8,
          reason:
            'Luxury hilltop resort with panoramic views across the entire Tengger caldera.',
          bookingUrl: '#',
        },
        {
          id: 'java-banana-bromo',
          name: 'Java Banana Bromo',
          area: 'Probolinggo',
          priceRange: '$',
          priceLabel: '$15–30/night',
          rating: 4.2,
          reason:
            'Budget-friendly base with a free shuttle to the jeep departure point.',
          bookingUrl: '#',
        },
      ],
    },
    {
      id: 'tumpak-sewu',
      name: 'Tumpak Sewu',
      region: 'East Java',
      latitude: -8.2307,
      longitude: 112.9169,
      bestTimeToVisit: {
        bestMonths: ['Dec', 'Jan', 'Feb', 'Mar'],
        weatherNotes:
          'Rainy season swells the waterfall to its fullest, creating a dramatic curtain of water.',
        crowdLevel: 'Low',
        reason:
          'Rainy season fills the falls for the most powerful and photogenic cascade.',
      },
      hotels: [
        {
          id: 'tumpak-sewu-camp',
          name: 'Tumpak Sewu Camp',
          area: 'Lumajang',
          priceRange: '$',
          priceLabel: '$10–25/night',
          rating: 4.3,
          reason:
            'Closest stay to the falls with guided trail packages and gear rental included.',
          bookingUrl: '#',
        },
        {
          id: 'hamid-guesthouse',
          name: 'The Hamid Guesthouse',
          area: 'Lumajang',
          priceRange: '$',
          priceLabel: '$12–22/night',
          rating: 4.1,
          reason:
            'Family-run guesthouse with home-cooked meals and a morning shuttle to the trailhead.',
          bookingUrl: '#',
        },
      ],
    },
    {
      id: 'borobudur-temple',
      name: 'Borobudur Temple',
      region: 'Yogyakarta',
      latitude: -7.6079,
      longitude: 110.2038,
      bestTimeToVisit: {
        bestMonths: ['May', 'Jun', 'Jul', 'Aug', 'Sep'],
        weatherNotes:
          'Dry season keeps the ancient stone pathways clear and sunrise ceremonies unobstructed.',
        crowdLevel: 'High',
        reason:
          'Low rainfall and clear morning light reveal the full scale and intricate carvings.',
      },
      hotels: [
        {
          id: 'manohara-hotel',
          name: 'Manohara Hotel',
          area: 'Borobudur',
          priceRange: '$$',
          priceLabel: '$70–130/night',
          rating: 4.4,
          reason:
            'The only on-site hotel — guests get exclusive pre-dawn access before the temple opens.',
          bookingUrl: '#',
        },
        {
          id: 'plataran-borobudur',
          name: 'Plataran Borobudur Resort',
          area: 'Borobudur',
          priceRange: '$$$',
          priceLabel: '$250–500/night',
          rating: 4.9,
          reason:
            'Luxury jungle resort with private sunrise tours and a stunning infinity pool.',
          bookingUrl: '#',
        },
        {
          id: 'sarasvati-borobudur',
          name: 'Sarasvati Borobudur',
          area: 'Borobudur',
          priceRange: '$$',
          priceLabel: '$55–95/night',
          rating: 4.5,
          reason:
            'Boutique hotel with rice field views and bicycle rentals for exploring nearby villages.',
          bookingUrl: '#',
        },
      ],
    },
    {
      id: 'bali',
      name: 'Bali',
      region: 'Bali',
      latitude: -8.3405,
      longitude: 115.092,
      bestTimeToVisit: {
        bestMonths: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
        weatherNotes:
          'Dry season with low humidity — ideal for beaches, rice terraces, and temple visits.',
        crowdLevel: 'High',
        reason:
          'Minimal rain and warm temperatures make this the peak season for outdoor activities island-wide.',
      },
      hotels: [
        {
          id: 'como-uma-ubud',
          name: 'COMO Uma Ubud',
          area: 'Ubud',
          priceRange: '$$$',
          priceLabel: '$350–600/night',
          rating: 4.9,
          reason:
            'Jungle retreat with a world-class spa and direct access to the Campuhan Ridge walk.',
          bookingUrl: '#',
        },
        {
          id: 'bisma-eight',
          name: 'Bisma Eight',
          area: 'Ubud',
          priceRange: '$$',
          priceLabel: '$90–160/night',
          rating: 4.7,
          reason:
            'Clifftop infinity pool with valley views, five minutes walk from central Ubud.',
          bookingUrl: '#',
        },
        {
          id: 'the-layar',
          name: 'The Layar Private Villas',
          area: 'Seminyak',
          priceRange: '$$$',
          priceLabel: '$280–450/night',
          rating: 4.8,
          reason:
            "Private pool villas steps from the beach clubs and Seminyak's dining strip.",
          bookingUrl: '#',
        },
      ],
    },
    {
      id: 'komodo-national-park',
      name: 'Komodo National Park',
      region: 'East Nusa Tenggara',
      latitude: -8.5833,
      longitude: 119.4833,
      bestTimeToVisit: {
        bestMonths: ['Apr', 'May', 'Jun', 'Jul', 'Aug'],
        weatherNotes:
          'Calm seas and dry skies make boat trips safe and wildlife encounters more rewarding.',
        crowdLevel: 'Moderate',
        reason:
          'Dry conditions and active komodo dragons create the best wildlife-spotting conditions.',
      },
      hotels: [
        {
          id: 'ayana-komodo',
          name: 'Ayana Komodo Resort',
          area: 'Waecicu Beach',
          priceRange: '$$$',
          priceLabel: '$300–550/night',
          rating: 4.8,
          reason:
            'Luxury beachfront resort with guided komodo treks and private snorkelling excursions.',
          bookingUrl: '#',
        },
        {
          id: 'plataran-komodo',
          name: 'Plataran Komodo',
          area: 'Labuan Bajo',
          priceRange: '$$$',
          priceLabel: '$220–400/night',
          rating: 4.7,
          reason:
            'Hilltop resort overlooking the bay with private boat charters and sunrise yoga.',
          bookingUrl: '#',
        },
        {
          id: 'la-prima-hotel',
          name: 'La Prima Hotel',
          area: 'Labuan Bajo',
          priceRange: '$',
          priceLabel: '$20–40/night',
          rating: 4.2,
          reason:
            'Affordable town-centre base with easy walking access to all boat tour operators.',
          bookingUrl: '#',
        },
      ],
    },
  ],
}
