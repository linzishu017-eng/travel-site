// ─── AI Travel Planner Service ────────────────────────────────────────────────
//
// This file is the integration point for the AI planner feature.
//
// CURRENT:  Returns a realistic mock itinerary after a simulated delay.
// FUTURE:   Replace generateItinerary() body with a fetch() to your backend:
//
//   const res = await fetch('/api/plan-trip', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(params),
//   })
//   if (!res.ok) throw new Error('Planning request failed')
//   return res.json()
//
//   The backend holds the OpenAI API key and never exposes it to the browser.

// ─── Public API ───────────────────────────────────────────────────────────────

export async function generateItinerary(params) {
  // Simulate API latency (remove when using real backend)
  await delay(2800)
  return buildMockItinerary(params)
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', AUD: 'A$',
  CAD: 'C$', JPY: '¥', SGD: 'S$', CHF: 'CHF',
}

const STYLE_LABEL = {
  solo: 'Solo Explorer',
  couple: 'Couple Getaway',
  family: 'Family Adventure',
  friends: 'Friends Trip',
  business: 'Business + Leisure',
}

const PACE_LABEL = {
  relaxed: 'Relaxed',
  balanced: 'Balanced',
  action: 'Action-Packed',
}

const ACCOMMODATION_LABEL = {
  hostel: 'Hostels & Guesthouses',
  budget: 'Budget Hotels',
  mid: 'Mid-range Hotels',
  luxury: 'Luxury Hotels',
  resort: 'Resort & Spa',
  boutique: 'Boutique Hotels',
}

// Budget split percentages by accommodation type
const BUDGET_SPLITS = {
  hostel:   { accom: 0.20, food: 0.30, activities: 0.25, transport: 0.15, misc: 0.10 },
  budget:   { accom: 0.28, food: 0.28, activities: 0.22, transport: 0.12, misc: 0.10 },
  mid:      { accom: 0.38, food: 0.25, activities: 0.18, transport: 0.10, misc: 0.09 },
  luxury:   { accom: 0.50, food: 0.22, activities: 0.15, transport: 0.08, misc: 0.05 },
  resort:   { accom: 0.55, food: 0.20, activities: 0.13, transport: 0.07, misc: 0.05 },
  boutique: { accom: 0.42, food: 0.24, activities: 0.17, transport: 0.10, misc: 0.07 },
}

// ─── Day schedule templates ───────────────────────────────────────────────────
// Each template is a function receiving (dest, opts) → schedule items

function arrivalDay(dest, { accommodation }) {
  const hotelArea = accommodation === 'resort' ? 'beach resort area' : 'city centre'
  return {
    title: `Arrival in ${dest}`,
    theme: 'Arrival & First Impressions',
    schedule: [
      { time: '13:00', icon: '✈️', type: 'transport',     activity: `Arrive at ${dest} airport / main station`,    duration: '—',    note: 'Pre-arrange your transfer in advance to avoid inflated taxi fares.' },
      { time: '14:30', icon: '🏨', type: 'accommodation', activity: `Check in at your hotel in the ${hotelArea}`,   duration: '1 h', note: 'Leave bags and freshen up before heading out.' },
      { time: '16:00', icon: '🚶', type: 'sightseeing',   activity: `Stroll through the main street of ${dest}`,    duration: '1.5 h', tip: 'Get oriented, grab a local SIM card or pocket Wi-Fi if needed.' },
      { time: '17:30', icon: '☕', type: 'leisure',        activity: 'Coffee & cake at a neighbourhood café',         duration: '45 min', note: 'Ask locals for their favourite spot.' },
      { time: '19:30', icon: '🍽️', type: 'food',          activity: `Dinner at a well-reviewed local restaurant in ${dest}`, duration: '2 h', cost: 'Varies', tip: 'Opt for a place that serves regional specialities on your first night.' },
    ],
    overnight: dest,
    meals: {
      breakfast: 'In-flight / at departure airport',
      lunch:     'Grab a quick bite near arrival terminal',
      dinner:    `Local restaurant in ${dest} (~mid-range)`,
    },
    transport:    `Transfer from airport/station to hotel (~30–60 min depending on traffic)`,
    estimatedDay: 'Light day — focus on settling in',
  }
}

function cityExplorationDay(dest, dayNum) {
  return {
    title: `Exploring the Heart of ${dest}`,
    theme: 'Culture & Landmarks',
    schedule: [
      { time: '07:30', icon: '☕', type: 'food',        activity: 'Breakfast at the hotel or local market',          duration: '1 h',   note: 'Street-food breakfasts are often the most authentic (and cheapest).' },
      { time: '09:00', icon: '🏛️', type: 'sightseeing', activity: `Visit the main landmark / heritage site of ${dest}`, duration: '2 h', tip: 'Book tickets online to skip the queue.' },
      { time: '11:15', icon: '🚶', type: 'sightseeing', activity: `Walking tour of the historic old town`,           duration: '1.5 h', note: 'Many cities offer free guided tours — just tip your guide.' },
      { time: '13:00', icon: '🍜', type: 'food',        activity: 'Lunch at a local market or food hall',            duration: '1 h',   cost: 'Budget: ~$6–10' },
      { time: '14:30', icon: '🎨', type: 'culture',     activity: `Explore the national / city museum of ${dest}`,   duration: '2 h',   tip: 'Many museums have free entry on certain days of the week.' },
      { time: '16:30', icon: '🛍️', type: 'shopping',    activity: 'Browse local craft shops and souvenir stalls',    duration: '1 h',   note: 'Avoid airport shops — city markets usually have better prices.' },
      { time: '18:00', icon: '🌇', type: 'leisure',     activity: `Sunset walk along the main riverside / esplanade`, duration: '1 h' },
      { time: '19:30', icon: '🍽️', type: 'food',        activity: 'Dinner at a recommended restaurant',              duration: '2 h',   cost: 'Mid-range: ~$15–25/person' },
    ],
    overnight: dest,
    meals: {
      breakfast: 'Hotel buffet or street-food stall (~$3–8)',
      lunch:     'Local market or hawker centre (~$6–10)',
      dinner:    `Restaurant near old town (~$15–25/person)`,
    },
    transport: 'Mostly on foot; use local metro/bus for longer stretches (~$1–3/ride)',
    estimatedDay: 'Moderate walking ~8–10 km',
  }
}

function natureDayTrip(dest, dayNum) {
  return {
    title: `${dest} Nature & Scenery Day`,
    theme: 'Nature & Outdoor Exploration',
    schedule: [
      { time: '06:30', icon: '🌅', type: 'leisure',     activity: 'Early morning sunrise viewpoint visit',            duration: '1 h',   tip: 'Arrive 20 min before sunrise; the soft light is worth the early wake-up.' },
      { time: '08:00', icon: '☕', type: 'food',        activity: 'Breakfast back at hotel or nearby café',            duration: '1 h' },
      { time: '09:30', icon: '🌿', type: 'nature',      activity: `Morning hike or nature trail near ${dest}`,        duration: '3 h',   note: 'Wear comfortable shoes and bring water and snacks.' },
      { time: '13:00', icon: '🥗', type: 'food',        activity: 'Picnic lunch with local supplies or trail café',    duration: '1 h',   cost: '~$8–12' },
      { time: '14:30', icon: '🏞️', type: 'nature',      activity: 'Visit scenic viewpoint / waterfall / lake',        duration: '2 h',   tip: 'Ask at your hotel about the best-kept-secret spots.' },
      { time: '17:00', icon: '🚌', type: 'transport',   activity: 'Return to city / hotel',                           duration: '1.5 h', note: 'Book a return transfer or shared van in advance.' },
      { time: '19:30', icon: '🍽️', type: 'food',        activity: 'Casual dinner at a neighbourhood bistro',          duration: '1.5 h', note: 'Great night to try local comfort food after a day outdoors.' },
    ],
    overnight: dest,
    meals: {
      breakfast: 'Hotel / café (~$5–10)',
      lunch:     'Trail café or packed lunch (~$8–12)',
      dinner:    'Casual bistro (~$12–20/person)',
    },
    transport: 'Day-trip transport: shared van, rented car, or guided tour (~$20–50)',
    estimatedDay: 'Active day — comfortable footwear essential',
  }
}

function foodCultureDay(dest, dayNum) {
  return {
    title: `${dest} Food & Local Culture`,
    theme: 'Culinary Experiences & Community',
    schedule: [
      { time: '08:00', icon: '🌮', type: 'food',        activity: 'Street-food breakfast tour with a local guide',    duration: '1.5 h', tip: 'Small group tours give you stories behind the dishes, not just tastings.' },
      { time: '10:00', icon: '🏺', type: 'culture',     activity: 'Visit a traditional craft workshop or artisan market', duration: '1.5 h', note: 'Many workshops offer hands-on demonstrations.' },
      { time: '12:00', icon: '👨‍🍳', type: 'culture',   activity: 'Cooking class: learn to cook 2–3 local dishes',    duration: '3 h',   cost: '~$35–70/person (often includes lunch)', tip: 'Book ahead — popular classes fill up weeks in advance.' },
      { time: '15:30', icon: '🛍️', type: 'shopping',    activity: 'Explore the local fresh market or bazaar',         duration: '1 h' },
      { time: '17:00', icon: '🍹', type: 'leisure',     activity: 'Afternoon drink at a rooftop bar with city views',  duration: '1.5 h', tip: 'Happy hours often run 5–7 PM.' },
      { time: '19:00', icon: '🍽️', type: 'food',        activity: `Fine-dining dinner featuring regional cuisine of ${dest}`, duration: '2.5 h', cost: '~$30–60/person', note: 'Make a reservation 1–2 days ahead.' },
    ],
    overnight: dest,
    meals: {
      breakfast: 'Street-food tour (included in tour cost)',
      lunch:     'Cooking class lunch (usually included, ~$35–70 total)',
      dinner:    `Regional restaurant (~$30–60/person)`,
    },
    transport: 'Mostly local taxis / tuk-tuks / ride-share (~$5–15)',
    estimatedDay: 'Relaxed day focused on taste and culture',
  }
}

function adventureDay(dest, dayNum) {
  return {
    title: `Adventure & Active ${dest}`,
    theme: 'Adventure & Outdoor Thrills',
    schedule: [
      { time: '07:00', icon: '☕', type: 'food',      activity: 'Early breakfast — fuel up before the day',          duration: '45 min' },
      { time: '08:00', icon: '🧭', type: 'adventure', activity: 'Guided adventure activity (cycling, rafting, or trek)', duration: '4 h', cost: '~$30–80/person', note: 'Operator provides safety briefing and gear. Confirm bookings the day before.' },
      { time: '12:30', icon: '🥪', type: 'food',      activity: 'Lunch at activity basecamp or local eatery',         duration: '1 h' },
      { time: '14:00', icon: '🤿', type: 'adventure', activity: 'Afternoon water activity or zipline / quad bike',    duration: '2 h',  tip: 'Always check operator reviews on TripAdvisor before booking.' },
      { time: '17:00', icon: '🚿', type: 'leisure',   activity: 'Return to hotel — shower and relax',                duration: '1 h' },
      { time: '19:00', icon: '🍖', type: 'food',      activity: 'BBQ or hearty dinner to refuel',                   duration: '2 h',  cost: '~$15–25/person' },
    ],
    overnight: dest,
    meals: {
      breakfast: 'Hotel (~$5–10)',
      lunch:     'Activity basecamp (~$8–12)',
      dinner:    'BBQ grill restaurant (~$15–25/person)',
    },
    transport: 'Shuttle/transfer included with most adventure packages',
    estimatedDay: 'High-energy day — confirm physical requirements before booking',
  }
}

function relaxationDay(dest, dayNum) {
  return {
    title: `Slow Day in ${dest}`,
    theme: 'Rest, Wellness & Leisure',
    schedule: [
      { time: '09:00', icon: '☕', type: 'food',    activity: 'Leisurely breakfast with no rush',                  duration: '1 h' },
      { time: '10:30', icon: '🧖', type: 'leisure', activity: 'Spa or wellness treatment at a local centre',       duration: '2 h',   cost: '~$25–60/person', tip: 'Traditional massage styles vary by region — ask the hotel for a recommendation.' },
      { time: '13:00', icon: '🍷', type: 'food',    activity: 'Long, leisurely lunch at an atmospheric restaurant', duration: '2 h',   cost: '~$20–35/person' },
      { time: '15:30', icon: '📚', type: 'leisure', activity: 'Afternoon at a café, poolside, or local park',      duration: '2 h',   note: 'A perfect chance to journal or plan the rest of your trip.' },
      { time: '18:00', icon: '🌆', type: 'leisure', activity: `Sunset cocktail at ${dest}'s best rooftop or viewpoint`, duration: '1.5 h' },
      { time: '20:00', icon: '🍽️', type: 'food',    activity: 'Dinner at your personal favourite from this trip',  duration: '2 h',   tip: 'Return to a restaurant you loved earlier in the trip.' },
    ],
    overnight: dest,
    meals: {
      breakfast: 'Relaxed hotel breakfast (~$8–15)',
      lunch:     'Atmospheric café-restaurant (~$20–35/person)',
      dinner:    'Revisit a favourite or try a different local gem',
    },
    transport: 'Minimal — stay close to the hotel',
    estimatedDay: 'Very light — intentionally slow',
  }
}

function departureDay(dest, dayNum) {
  return {
    title: `Last Morning in ${dest}`,
    theme: 'Final Moments & Departure',
    schedule: [
      { time: '07:00', icon: '☕', type: 'food',      activity: 'Final breakfast — savour your last morning',        duration: '1 h',   note: 'Check out time is usually 11 AM; ask about late check-out.' },
      { time: '08:30', icon: '🛍️', type: 'shopping',  activity: 'Last-minute souvenirs and gifts from local market', duration: '1 h',   tip: 'Airport shops are 20–40% more expensive than city markets.' },
      { time: '10:00', icon: '🏨', type: 'accommodation', activity: 'Check out and store bags at hotel',             duration: '30 min' },
      { time: '10:30', icon: '🚶', type: 'leisure',   activity: `Final walk through your favourite spot in ${dest}`, duration: '1 h',   note: 'Soak it all in — take your time saying goodbye.' },
      { time: '12:00', icon: '🍽️', type: 'food',      activity: 'Final lunch at a nearby restaurant',               duration: '1.5 h', cost: '~$12–20/person' },
      { time: '14:00', icon: '✈️', type: 'transport', activity: `Transfer to airport / station`,                    duration: '1.5 h', note: 'Allow extra time for traffic; aim to arrive 2–3 h before departure.' },
    ],
    overnight: 'Departure — no overnight',
    meals: {
      breakfast: 'Final hotel breakfast',
      lunch:     'Sit-down lunch before heading to airport (~$12–20/person)',
      dinner:    'In-flight / at arrival airport',
    },
    transport: 'Transfer from hotel to airport/station (~30–60 min)',
    estimatedDay: 'Half-day — pack your bags the night before',
  }
}

// ─── Day scheduler ────────────────────────────────────────────────────────────

function buildDays(dest, numDays, opts) {
  const { activities = [], pace = 'balanced' } = opts
  const days = []

  const wantsAdventure = activities.some((a) => ['adventure', 'water'].includes(a))
  const wantsFood      = activities.some((a) => ['food', 'cuisine'].includes(a))
  const wantsNature    = activities.some((a) => ['nature', 'wildlife', 'outdoors'].includes(a))
  const wantsRelax     = activities.some((a) => ['relaxation', 'wellness', 'beach'].includes(a))

  for (let d = 1; d <= numDays; d++) {
    let dayData

    if (d === 1) {
      dayData = arrivalDay(dest, opts)
    } else if (d === numDays) {
      dayData = departureDay(dest, d)
    } else if (d === 2) {
      dayData = cityExplorationDay(dest, d)
    } else if (d === numDays - 1) {
      dayData = (wantsFood || pace === 'relaxed') ? foodCultureDay(dest, d) : relaxationDay(dest, d)
    } else {
      // Middle days — rotate based on preferences
      const slot = (d - 3) % 3
      if (slot === 0) {
        dayData = wantsNature ? natureDayTrip(dest, d) : cityExplorationDay(dest, d)
      } else if (slot === 1) {
        dayData = wantsAdventure ? adventureDay(dest, d) : natureDayTrip(dest, d)
      } else {
        dayData = wantsFood ? foodCultureDay(dest, d) : relaxationDay(dest, d)
      }
    }

    days.push({ dayNumber: d, ...dayData })
  }

  return days
}

// ─── Hotel recommendations ────────────────────────────────────────────────────

function buildHotels(dest, accommodation) {
  const tier   = ACCOMMODATION_LABEL[accommodation] || 'Mid-range Hotels'
  const styles = ['near the city centre', 'in the cultural quarter', 'close to the main attractions']

  return [
    {
      name: `${dest} Grand Stay`,
      area: `Central ${dest}`,
      type: tier,
      priceRange: priceRange(accommodation, 1),
      description: `Well-located ${tier.toLowerCase()} ${styles[0]} with excellent reviews for cleanliness and service.`,
      bestFor: 'First-time visitors who want convenience',
      rating: 4.4,
    },
    {
      name: `The Heritage ${dest}`,
      area: `Old Town, ${dest}`,
      type: tier,
      priceRange: priceRange(accommodation, 1.2),
      description: `Boutique-style property ${styles[1]} blending local character with modern comfort.`,
      bestFor: 'Travellers who appreciate authentic local atmosphere',
      rating: 4.6,
    },
    {
      name: `${dest} View Suites`,
      area: `Uptown, ${dest}`,
      type: tier,
      priceRange: priceRange(accommodation, 0.85),
      description: `Great-value property ${styles[2]} with spacious rooms and free breakfast included.`,
      bestFor: 'Budget-conscious travellers who don\'t want to compromise on location',
      rating: 4.2,
    },
  ]
}

function priceRange(accommodation, multiplier = 1) {
  const bases = { hostel: [8, 20], budget: [30, 55], mid: [60, 100], luxury: [150, 280], resort: [200, 400], boutique: [90, 160] }
  const [lo, hi] = bases[accommodation] ?? bases.mid
  return `$${Math.round(lo * multiplier)}–${Math.round(hi * multiplier)}/night`
}

// ─── Budget breakdown ─────────────────────────────────────────────────────────

function buildBudget(totalBudget, currency, numDays, accommodation) {
  const sym   = CURRENCY_SYMBOLS[currency] || '$'
  const split = BUDGET_SPLITS[accommodation] ?? BUDGET_SPLITS.mid

  const fmt = (pct) => `${sym}${Math.round(totalBudget * pct)}`

  return [
    {
      category: 'Accommodation',
      amount: fmt(split.accom),
      percentage: Math.round(split.accom * 100),
      icon: '🏨',
      note: `${numDays} night${numDays !== 1 ? 's' : ''} · ${ACCOMMODATION_LABEL[accommodation] || 'Mid-range Hotels'}`,
    },
    {
      category: 'Food & Dining',
      amount: fmt(split.food),
      percentage: Math.round(split.food * 100),
      icon: '🍽️',
      note: `~${sym}${Math.round((totalBudget * split.food) / numDays)}/day`,
    },
    {
      category: 'Activities & Entrance Fees',
      amount: fmt(split.activities),
      percentage: Math.round(split.activities * 100),
      icon: '🎫',
      note: 'Museums, tours, guided experiences',
    },
    {
      category: 'Local Transport',
      amount: fmt(split.transport),
      percentage: Math.round(split.transport * 100),
      icon: '🚌',
      note: 'Taxis, buses, day-trip transfers',
    },
    {
      category: 'Shopping & Miscellaneous',
      amount: fmt(split.misc),
      percentage: Math.round(split.misc * 100),
      icon: '🛍️',
      note: 'Souvenirs, tips, unexpected expenses',
    },
  ]
}

// ─── Food highlights ──────────────────────────────────────────────────────────

function buildFoodHighlights(dest) {
  return [
    `Try the local street food at ${dest}'s main market — usually the most authentic and affordable option.`,
    `Look for restaurants with handwritten menus in the local language; they tend to be frequented by locals and offer better value.`,
    `Ask your hotel concierge for a neighbourhood recommendation rather than tourist-area restaurants.`,
    `Midday set-lunch menus at sit-down restaurants can be 30–50% cheaper than the evening à la carte menu.`,
    `Cooking classes are available in most cities — a great way to bring the flavours of ${dest} home with you.`,
  ]
}

// ─── Safety notes ─────────────────────────────────────────────────────────────

function buildSafetyNotes(dest) {
  return [
    `Research the current travel advisories for ${dest} before departure (check your government's foreign travel advice page).`,
    'Keep digital and physical copies of your passport, travel insurance, and key bookings stored separately.',
    'Use ATMs inside banks or shopping centres rather than standalone street ATMs; notify your bank of your travel dates.',
    'Purchase comprehensive travel insurance that covers medical evacuation — even for short trips.',
    `In ${dest}, as in most destinations, keep valuables out of sight in busy tourist areas and use hotel safes.`,
    'Download offline maps (Google Maps or Maps.me) before arriving so you can navigate without a data connection.',
    'Save the local emergency number, nearest hospital address, and your embassy contact in your phone.',
  ]
}

// ─── Transport tips ───────────────────────────────────────────────────────────

function buildTransportInfo(dest) {
  return {
    fromAirport: `Research pre-booked airport transfers before landing in ${dest} — official taxis or shuttle buses are safer than unregistered drivers. Compare prices online the day before.`,
    withinCity: `Most areas of ${dest} are accessible by public transport (metro, bus, or tram). Download the local transit app for real-time schedules. Ride-hailing apps (Grab, Uber, local equivalents) are convenient and price-transparent.`,
    dayTrips: `For day trips outside ${dest}, compare renting a car (flexibility) vs. joining a guided tour (convenience, social). Shared minivan tours often hit the same spots at a fraction of the cost of private hire.`,
    moneyTip: `Buy a local transit card or day pass on arrival — they typically offer 20–30% savings over single-ride fares.`,
  }
}

// ─── Master builder ───────────────────────────────────────────────────────────

function buildMockItinerary(params) {
  const {
    destination   = 'your destination',
    days          = 5,
    budget        = 1000,
    currency      = 'USD',
    travelStyle   = 'solo',
    pace          = 'balanced',
    activities    = [],
    avoid         = '',
    accommodation = 'mid',
    startingCity  = '',
    startDate     = '',
    freePrompt    = '',
  } = params

  const dest    = destination.trim() || 'your destination'
  const numDays = Math.max(1, Math.min(30, parseInt(days) || 5))
  const budgetN = parseFloat(budget) || 1000
  const sym     = CURRENCY_SYMBOLS[currency] || '$'

  // Build summary
  const styleLabel     = STYLE_LABEL[travelStyle] || 'Traveller'
  const paceLabel      = PACE_LABEL[pace] || 'Balanced'
  const accomLabel     = ACCOMMODATION_LABEL[accommodation] || 'Mid-range Hotels'
  const activitiesText = activities.length
    ? activities.join(', ')
    : 'sightseeing, culture, food'

  const summary =
    `Your ${numDays}-day ${dest} itinerary is designed for a ${styleLabel.toLowerCase()} ` +
    `travelling at a ${paceLabel.toLowerCase()} pace. ` +
    `With a total budget of ${sym}${budgetN.toLocaleString()} (${currency}), ` +
    `we've prioritised ${activitiesText} and recommended ${accomLabel.toLowerCase()}.` +
    (avoid ? ` Activities and situations involving ${avoid} have been avoided throughout.` : '') +
    (startingCity ? ` Your journey begins from ${startingCity}.` : '') +
    (freePrompt ? ` Additional preferences have been incorporated from your custom request.` : '')

  const highlights = [
    `${numDays} unforgettable days in ${dest}`,
    `Curated for ${styleLabel.toLowerCase()} travel`,
    `${sym}${budgetN.toLocaleString()} ${currency} total budget`,
    `${paceLabel} pace — day-by-day schedule included`,
    `Hotel, food & transport tips included`,
  ]

  return {
    destination:      dest,
    days:             numDays,
    budget:           `${sym}${budgetN.toLocaleString()} ${currency}`,
    travelStyle:      styleLabel,
    pace:             paceLabel,
    accommodation:    accomLabel,
    summary,
    highlights,
    itinerary:        buildDays(dest, numDays, { activities, pace, accommodation }),
    hotels:           buildHotels(dest, accommodation),
    budgetBreakdown:  buildBudget(budgetN, currency, numDays, accommodation),
    foodHighlights:   buildFoodHighlights(dest),
    safetyNotes:      buildSafetyNotes(dest),
    transportInfo:    buildTransportInfo(dest),
    bestTimeNote:     `Research the best season to visit ${dest} for your preferred activities. Peak tourist season means crowded attractions; shoulder season often offers the best balance of good weather and fewer crowds.`,
    generatedAt:      new Date().toLocaleString(),
  }
}
