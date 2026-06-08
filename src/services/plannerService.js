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

/**
 * Generate a trip itinerary.
 *
 * Attempts to call the server-side OpenAI endpoint (/api/generate-itinerary).
 * Falls back silently to the local mock when the endpoint is unavailable, the
 * API key is missing, or any error occurs — callers always get a usable result.
 *
 * @param {object}      params       - Form values from AiPlanner
 * @param {object|null} plannerData  - Pre-fetched Supabase data (attractions, regions, hotels)
 */
export async function generateItinerary(params, plannerData = null) {
  try {
    const aiData = await callOpenAI(params, plannerData)
    return transformAiResponse(aiData, params, plannerData)
  } catch (err) {
    console.warn('[plannerService] AI generation failed — using mock fallback:', err.message)
    // Brief delay so the typing indicator doesn't vanish instantly
    await delay(900)
    const mock = buildMockItinerary(params, plannerData)
    return {
      ...mock,
      source:  'mock',
      aiError: err.userMessage ?? 'AI itinerary generation failed.',
    }
  }
}

// ─── OpenAI API call ──────────────────────────────────────────────────────────

async function callOpenAI(params, plannerData) {
  const body = {
    destination:             String(params.destination ?? '').trim(),
    days:                    params.days,
    budgetAmount:            params.budget !== '' && params.budget != null
                               ? parseFloat(params.budget) || null
                               : null,
    budgetCurrency:          params.currency ?? 'USD',
    travelStyle:             params.travelStyle,
    interests:               params.interests ?? [],
    transportPreference:     params.transport,
    accommodationPreference: params.accommodation,
    restrictions:            params.avoid ?? '',
    plannerData: {
      attractions: (plannerData?.attractions ?? [])
        .slice(0, 20)
        .map((a) => ({ name: a.name, region: a.region ?? '' })),
      regions: (plannerData?.regions ?? [])
        .slice(0, 10)
        .map((r) => r.name ?? r),
    },
  }

  const res = await fetch('/api/generate-itinerary', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
    signal:  AbortSignal.timeout(30_000),
  })

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}))
    const msg = errData.error || `API error ${res.status}`
    const e   = new Error(msg)
    e.userMessage = msg
    throw e
  }

  return res.json()
}

// ─── AI response → itinerary shape ───────────────────────────────────────────

/**
 * Map the OpenAI JSON response to the same shape buildMockItinerary returns,
 * so existing UI components work without modification.
 */
function transformAiResponse(aiData, params, plannerData) {
  const {
    destination   = 'your destination',
    days          = 5,
    budget        = '',
    currency      = 'USD',
    travelStyle   = 'balanced',
    transport     = 'mixed',
    interests:    rawInterests,
    activities:   rawActivities,
    avoid         = '',
    accommodation = 'mid',
  } = params

  const interests = rawInterests ?? rawActivities ?? []
  const numDays   = Math.max(1, Math.min(14, parseInt(days, 10) || 5))
  const budgetN   = budget !== '' && budget != null ? parseFloat(budget) || 1000 : 1000
  const sym       = CURRENCY_SYMBOLS[currency] || '$'
  const hasBudget = budget !== '' && budget != null && String(budget).trim() !== ''

  const styleLabel     = STYLE_LABEL[travelStyle]     || 'Traveller'
  const derivedPace    = STYLE_PACE[travelStyle]       ?? 'balanced'
  const paceLabel      = PACE_LABEL[derivedPace]       || 'Balanced'
  const accomLabel     = ACCOMMODATION_LABEL[accommodation] || 'Mid-range Hotels'
  const transportLabel = TRANSPORT_LABEL[transport]    || 'Mixed'

  // ── Map day objects ────────────────────────────────────────────────────
  const itinerary = (aiData.days ?? []).slice(0, numDays).map((d) => ({
    dayNumber:     d.day         ?? 1,
    title:         d.title       ?? '',
    morning:       d.morning     ?? '',
    afternoon:     d.afternoon   ?? '',
    evening:       d.evening     ?? '',
    meals:         d.meals       ?? null,
    transport:     d.transport   ?? '',
    estimatedCost: d.estimatedCost ?? '',
    tips:          d.tips        ?? '',
  }))

  // ── Map budget breakdown — attach icons the UI expects ─────────────────
  const ICON_MAP = [
    ['accommodation', '🏨'], ['food', '🍽️'], ['dining', '🍽️'],
    ['activities', '🎫'], ['transport', '🚌'], ['miscellaneous', '🛍️'],
    ['shopping', '🛍️'], ['buffer', '💰'],
  ]
  function iconFor(category) {
    const lc = (category ?? '').toLowerCase()
    for (const [word, icon] of ICON_MAP) {
      if (lc.includes(word)) return icon
    }
    return '💰'
  }

  let budgetBreakdown = (aiData.budgetBreakdown ?? []).map((item) => ({
    category:   item.category   ?? '',
    amount:     item.amount     ?? '',
    percentage: item.percentage ?? 0,
    icon:       iconFor(item.category),
    note:       item.note       ?? '',
  }))

  // Fall back to the mock budget builder if AI omitted the breakdown
  if (!budgetBreakdown.length) {
    budgetBreakdown = buildBudget(budgetN, currency, numDays, accommodation)
  }

  // ── Real hotels from plannerData ───────────────────────────────────────
  const realHotels = (plannerData?.hotels ?? [])
    .filter((h) => h.name)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 3)

  return {
    destination,
    days:                    numDays,
    budget:                  hasBudget ? `${sym}${budgetN.toLocaleString()} ${currency}` : 'Flexible',
    hasBudget,
    travelStyle:             styleLabel,
    pace:                    paceLabel,
    accommodation:           accomLabel,
    accommodationKey:        accommodation,
    accommodationPriceRange: priceRange(accommodation),
    transport:               transportLabel,
    interests,
    currency,
    sym,
    summary:    aiData.summary ?? '',
    highlights: [
      `${numDays} unforgettable days in ${destination}`,
      `${styleLabel} style — ${paceLabel.toLowerCase()} pace`,
      hasBudget ? `${sym}${budgetN.toLocaleString()} ${currency} total budget` : 'Budget-flexible itinerary',
      `Getting around: ${transportLabel}`,
      'AI-generated personalised itinerary',
    ],
    itinerary,
    usingRealAttractions: (plannerData?.attractions ?? []).length > 0,
    dataNote:             null,
    restrictionsNote:     avoid.trim()
                            ? `This plan considers your restrictions: ${avoid.trim()}.`
                            : null,
    realHotels,
    budgetBreakdown,
    foodHighlights: Array.isArray(aiData.foodHighlights) && aiData.foodHighlights.length
                      ? aiData.foodHighlights
                      : buildFoodHighlights(destination),
    safetyNotes:    buildSafetyNotes(destination),
    transportInfo:  aiData.transportInfo ?? buildTransportInfo(destination, transport),
    bestTimeNote:   aiData.seasonalAdvice ?? aiData.bestTimeNote
                      ?? `Research the best season to visit ${destination} for your preferred activities.`,
    generatedAt:    new Date().toLocaleString(),
    source:         'openai',
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', AUD: 'A$',
  CAD: 'C$', JPY: '¥', SGD: 'S$', CHF: 'CHF',
}

// Approximate USD conversion rates (mid-2024 reference; used for budget tier only)
const ROUGH_USD_RATES = {
  USD: 1, EUR: 1.08, GBP: 1.27, AUD: 0.65,
  CAD: 0.73, JPY: 0.0065, SGD: 0.74, CHF: 1.12,
}

/**
 * Classify a total budget into a tier: 'low' | 'medium' | 'high'.
 * Converts to USD per day before comparing thresholds.
 */
function classifyBudgetTier(totalBudget, numDays, currency) {
  const rate = ROUGH_USD_RATES[currency] ?? 1
  const perDayUSD = (totalBudget / numDays) * rate
  if (perDayUSD < 80)  return 'low'
  if (perDayUSD < 250) return 'medium'
  return 'high'
}

/**
 * Derive final budget level, letting explicit travel styles override the tier.
 *  • 'luxury' travelStyle → always 'high'
 *  • 'budget' travelStyle → always 'low'
 *  • Otherwise use the budget amount tier
 */
function deriveBudgetLevel(travelStyle, budgetTier) {
  if (travelStyle === 'luxury') return 'high'
  if (travelStyle === 'budget') return 'low'
  return budgetTier
}

/**
 * Post-process a day base object: replace generic USD price hints in meal
 * strings with budget-level-appropriate values for the trip's currency.
 *
 * Matches patterns like ~$X–Y, ~$X–$Y, $X–Y/person and replaces with
 * tier-appropriate ranges.  Strings without a price hint are left unchanged.
 *
 * @param {object} dayBase     - day object with a `meals` property
 * @param {string} budgetLevel - 'low' | 'medium' | 'high'
 * @param {string} sym         - currency symbol
 */
function applyBudgetToMeals(dayBase, budgetLevel, sym) {
  const MEAL_RANGES = {
    low:    { breakfast: `${sym}2–5`,    lunch: `${sym}4–8`,    dinner: `${sym}6–12`   },
    medium: { breakfast: `${sym}5–12`,   lunch: `${sym}8–18`,   dinner: `${sym}15–28`  },
    high:   { breakfast: `${sym}10–20`,  lunch: `${sym}15–30`,  dinner: `${sym}30–60`  },
  }
  const ranges = MEAL_RANGES[budgetLevel] ?? MEAL_RANGES.medium
  const PRICE_RE = /~?\$\d+(?:[–\-]\$?\d+)?(?:\/person)?/g

  if (!dayBase.meals) return dayBase

  const meals = { ...dayBase.meals }

  if (meals.breakfast && PRICE_RE.test(meals.breakfast)) {
    meals.breakfast = meals.breakfast.replace(PRICE_RE, ranges.breakfast)
  }
  PRICE_RE.lastIndex = 0
  if (meals.lunch && PRICE_RE.test(meals.lunch)) {
    meals.lunch = meals.lunch.replace(PRICE_RE, ranges.lunch)
  }
  PRICE_RE.lastIndex = 0
  if (meals.dinner && PRICE_RE.test(meals.dinner)) {
    meals.dinner = meals.dinner.replace(PRICE_RE, ranges.dinner)
  }

  return { ...dayBase, meals }
}

const STYLE_LABEL = {
  // New travel-style values
  relaxed:  'Relaxed',
  balanced: 'Balanced',
  packed:   'Action-Packed',
  luxury:   'Luxury',
  budget:   'Budget-Friendly',
  // Legacy values kept for backward compatibility
  solo:     'Solo Explorer',
  couple:   'Couple Getaway',
  family:   'Family Adventure',
  friends:  'Friends Trip',
  business: 'Business + Leisure',
}

// Derive pace from the new unified travelStyle values.
const STYLE_PACE = {
  relaxed:  'relaxed',
  balanced: 'balanced',
  packed:   'action',
  luxury:   'balanced',
  budget:   'balanced',
}

const PACE_LABEL = {
  relaxed:  'Relaxed',
  balanced: 'Balanced',
  action:   'Action-Packed',
}

const TRANSPORT_LABEL = {
  public:  'Public Transport',
  walking: 'Walking',
  driving: 'Driving',
  mixed:   'Mixed',
}

const ACCOMMODATION_LABEL = {
  hostel:    'Hostels',
  budget:    'Budget Hotels',
  mid:       'Mid-range Hotels',
  luxury:    'Luxury Hotels',
  apartment: 'Apartments',
  // Legacy keys kept for backward compatibility
  resort:   'Resort & Spa',
  boutique: 'Boutique Hotels',
}

// Budget split percentages by accommodation type
const BUDGET_SPLITS = {
  hostel:    { accom: 0.20, food: 0.30, activities: 0.25, transport: 0.15, misc: 0.10 },
  budget:    { accom: 0.28, food: 0.28, activities: 0.22, transport: 0.12, misc: 0.10 },
  mid:       { accom: 0.38, food: 0.25, activities: 0.18, transport: 0.10, misc: 0.09 },
  luxury:    { accom: 0.50, food: 0.22, activities: 0.15, transport: 0.08, misc: 0.05 },
  apartment: { accom: 0.30, food: 0.32, activities: 0.20, transport: 0.10, misc: 0.08 },
  resort:    { accom: 0.55, food: 0.20, activities: 0.13, transport: 0.07, misc: 0.05 },
  boutique:  { accom: 0.42, food: 0.24, activities: 0.17, transport: 0.10, misc: 0.07 },
}

// ─── Daily cost estimator ─────────────────────────────────────────────────────

function dailyCostStr(sym, budget, numDays, accommodation, activityLevel = 'moderate') {
  const perDay   = budget / numDays
  const mult     = { light: 0.75, moderate: 1.0, active: 1.2 }[activityLevel] ?? 1.0
  const base     = Math.round(perDay * mult)
  const lo       = Math.round(base * 0.85)
  const hi       = Math.round(base * 1.15)
  return `${sym}${lo}–${sym}${hi}/person`
}

// ─── Day template builders ────────────────────────────────────────────────────
// Each returns: { title, morning, afternoon, evening, meals, transport, tips }
// estimatedCost is injected by buildDays after the fact.

function buildArrivalDay(dest, opts) {
  const { travelStyle = 'balanced', accommodation = 'mid', transport = 'mixed' } = opts
  const hotelLabel = (ACCOMMODATION_LABEL[accommodation] || 'Mid-range Hotels').toLowerCase()
  const isLuxury   = travelStyle === 'luxury'
  const isBudget   = travelStyle === 'budget'
  const isPacked   = travelStyle === 'packed'
  const isRelaxed  = travelStyle === 'relaxed'

  const morning = isLuxury
    ? `Your private transfer meets you at arrivals in ${dest}. After a smooth check-in at your luxury property, enjoy a welcome drink while your bags are settled.`
    : isBudget
    ? `Navigate to ${dest} on the airport bus or metro — cheapest and most scenic option. Check into your accommodation and stash your bags in a locker.`
    : isPacked
    ? `Transfer quickly to your ${hotelLabel}, drop your bags and freshen up. You'll still have several good hours to explore before dinner.`
    : `Arrive in ${dest} and make your way to your ${hotelLabel}. Check in, freshen up, and drop your luggage — the city is already waiting outside.`

  const afternoon = isRelaxed
    ? `An unplanned afternoon stroll around your neighbourhood. Find a café, sit outside, and let ${dest} come to you. Pick up a local SIM card when convenient.`
    : isPacked
    ? `Scout tomorrow's key sights on foot: walk to the main square, find the nearest metro stop, and shortlist two or three dinner options nearby.`
    : isBudget
    ? `Walk the streets around your accommodation to get your bearings. Locate a supermarket for cheap snacks and a map of the free attractions.`
    : `Explore the area around your hotel. Get your bearings, find a neighbourhood café, and start tuning in to the rhythm of ${dest}.`

  const evening = isLuxury
    ? `Dinner reservation at one of ${dest}'s celebrated restaurants — let the local cuisine make a strong first impression.`
    : isBudget
    ? `Seek out a street food market or hawker centre for your first meal — the most authentic and affordable option in ${dest}.`
    : isRelaxed
    ? `A quiet, easy dinner at a neighbourhood spot. No tourist traps, no rush — just a good meal and an early night after the journey.`
    : `Casual first-night dinner at a well-reviewed local restaurant close to your hotel. An early night sets you up for tomorrow's adventures.`

  return {
    title: `Arrival in ${dest}`,
    morning,
    afternoon,
    evening,
    meals: {
      breakfast: 'In-flight or at departure airport',
      lunch: 'Quick bite near arrival terminal',
      dinner: isLuxury
        ? `Fine-dining restaurant in ${dest}`
        : isBudget
        ? 'Street food or hawker centre (~$5–12)'
        : `Local restaurant near accommodation`,
    },
    transport: transport === 'public'
      ? `Airport metro or bus to city centre. Buy a transit card at arrivals — you'll use it all week.`
      : transport === 'driving'
      ? `Collect hire car at airport. Pre-confirm hotel parking and check road rules before arriving.`
      : `Official airport taxi, shuttle, or pre-booked transfer to your ${hotelLabel}. Always use licensed operators and compare prices the day before.`,
    tips: `Pre-download an offline map of ${dest} before landing. Notify your bank of your travel dates. Keep passport and travel insurance accessible throughout the journey.`,
  }
}

function buildCityDay(dest, dayNum, opts) {
  const { travelStyle = 'balanced', interests = [], transport = 'mixed' } = opts
  const isPacked      = travelStyle === 'packed'
  const isRelaxed     = travelStyle === 'relaxed'
  const isLuxury      = travelStyle === 'luxury'
  const isBudget      = travelStyle === 'budget'
  const wantsFood     = interests.includes('food')
  const wantsCulture  = interests.includes('culture') || interests.includes('museums')
  const wantsShopping = interests.includes('shopping')
  const wantsPhoto    = interests.includes('photography')
  const wantsNight    = interests.includes('nightlife')

  const morning = isPacked
    ? `Early start at the main heritage site or landmark of ${dest} before crowds build. Follow it with a walking tour of the historic quarter — back-to-back, maximum sightseeing.`
    : isLuxury
    ? `A private guide leads you through the highlights of ${dest}, unlocking access to lesser-known corners and private collections that most visitors never see.`
    : wantsCulture
    ? `Morning visit to ${dest}'s most celebrated historical site or museum. Book tickets online the night before to skip the queue, then walk through the old town at your own pace.`
    : `Start at ${dest}'s most iconic landmark. Early morning offers better light and shorter queues — worth the earlier alarm clock.`

  const afternoon = wantsShopping
    ? `Afternoon in the craft market and artisan quarter — browse locally made products, pick up souvenirs (far cheaper here than at airport shops), and take your time comparing.`
    : wantsPhoto
    ? `Spend the afternoon hunting ${dest}'s most photogenic corners: colour-saturated alleyways, rooftop viewpoints, and neighbourhoods that look best in afternoon light.`
    : isRelaxed
    ? `A leisurely afternoon at a riverside café or shaded park. Let the morning's sightseeing settle before the evening begins.`
    : isBudget
    ? `Free afternoon attractions: public parks, open-air markets, and neighbourhood murals cost nothing and show you a more authentic side of ${dest}.`
    : `Explore the cultural quarter — visit a gallery, browse artisan shops, and take a sunset walk along ${dest}'s main promenade before dinner.`

  const evening = wantsNight
    ? `Cocktails at a rooftop bar (happy hour usually 5–7pm), then dinner at a lively local restaurant. If you're up for it, explore ${dest}'s nightlife scene after 10pm.`
    : wantsFood
    ? `Dinner at a restaurant where locals actually eat — away from the tourist strip. Order the regional speciality and ask the waiter for their personal recommendation.`
    : isLuxury
    ? `Dinner reservation at a critically acclaimed ${dest} restaurant, followed by a quiet digestif at a sophisticated hotel bar.`
    : `Dinner at a recommended spot near the old town, followed by an evening walk to see ${dest} after dark — an entirely different city at night.`

  return {
    title: `${dest} City Highlights`,
    morning,
    afternoon,
    evening,
    meals: {
      breakfast: wantsFood ? 'Street food breakfast tour or market stall' : 'Hotel breakfast or neighbourhood café',
      lunch: 'Local hawker centre, food hall, or market (~$6–12)',
      dinner: isLuxury
        ? 'Fine-dining restaurant (~$40–80/person)'
        : wantsFood
        ? 'Regional restaurant recommended by locals (~$15–25/person)'
        : 'Restaurant near old town (~$15–25/person)',
    },
    transport: transport === 'walking'
      ? `Mostly on foot — wear comfortable shoes. Pack water and a portable charger.`
      : transport === 'public'
      ? `Metro and local buses cover all of today's sites. Single-ride tickets or a day pass from a nearby station.`
      : `On foot for sightseeing; taxis or ride-share for longer stretches (~$3–10/ride).`,
    tips: wantsCulture
      ? `Many museums offer free entry on specific days or evenings — check the website in advance. A student or youth card often unlocks further discounts.`
      : wantsPhoto
      ? `Golden hour in ${dest} starts 1–2 hours before sunset. Arrive at viewpoints 20 minutes early for the best positions — and stay for the blue hour.`
      : `Book popular attractions the night before. Queues at headline sites can add 45–90 minutes in peak season.`,
  }
}

function buildNatureDay(dest, dayNum, opts) {
  const { travelStyle = 'balanced', interests = [], transport = 'mixed' } = opts
  const isPacked       = travelStyle === 'packed'
  const isRelaxed      = travelStyle === 'relaxed'
  const wantsAdventure = interests.includes('adventure')
  const wantsPhoto     = interests.includes('photography')
  const wantsFamily    = interests.includes('family')

  const morning = wantsFamily
    ? `A family-friendly outdoor excursion: a wildlife sanctuary, botanical garden walk, or an easy nature trail accessible for all ages and fitness levels.`
    : isPacked || wantsAdventure
    ? `Early alarm for a sunrise hike to the most scenic viewpoint near ${dest}. Depart by 6:30am and you'll have the panorama to yourself before the day-trippers arrive.`
    : isRelaxed
    ? `A gentle morning walk through a local park, botanical garden, or riverside path. Bring coffee and simply enjoy being outside without a schedule.`
    : `Morning nature excursion: a guided hike, nature trail, or visit to the national park closest to ${dest}. Pack water, snacks, and sunscreen.`

  const afternoon = wantsPhoto
    ? `Spend the afternoon at ${dest}'s most photogenic natural landmark — a waterfall, volcanic viewpoint, rice terrace, or coastal cliff. Afternoon light creates dramatic shadows worth capturing.`
    : isPacked
    ? `A second outdoor activity after lunch — kayaking, cycling, or a forest canopy walk — before returning to the city by early evening.`
    : isRelaxed
    ? `A slow afternoon at a scenic lake, viewpoint, or waterfall. Take your time; this isn't a race.`
    : `Visit a scenic lake, waterfall, or nature reserve in the afternoon. Ask locals at the trailhead about hidden spots not on the tourist maps.`

  const evening = `Return to ${dest} by early evening. A hot shower and a long, casual dinner at a neighbourhood bistro — tonight calls for comfort food after a day outdoors.`

  return {
    title: `${dest} Nature & Scenery`,
    morning,
    afternoon,
    evening,
    meals: {
      breakfast: 'Light hotel breakfast or energy bar before the morning excursion',
      lunch: 'Packed lunch or trail café (~$8–14)',
      dinner: 'Casual bistro or local restaurant back in the city (~$12–22/person)',
    },
    transport: transport === 'driving'
      ? `Drive to the nature site — gives you maximum flexibility and access to more remote locations. Confirm road conditions the night before.`
      : `Shared minivan tour or rented scooter/bicycle for the day (~$15–40). Book the previous evening as popular tours fill up.`,
    tips: wantsAdventure
      ? `Always verify adventure operators are licensed and insured. Read recent TripAdvisor or Google reviews before booking activities.`
      : `Wear layers — temperatures at elevated viewpoints can drop significantly from the valley below. Start early to avoid peak midday heat.`,
  }
}

function buildFoodCultureDay(dest, dayNum, opts) {
  const { travelStyle = 'balanced', interests = [] } = opts
  const isLuxury      = travelStyle === 'luxury'
  const isBudget      = travelStyle === 'budget'
  const wantsFood     = interests.includes('food')
  const wantsCulture  = interests.includes('culture') || interests.includes('museums')
  const wantsShopping = interests.includes('shopping')
  const wantsNight    = interests.includes('nightlife')

  const morning = wantsFood
    ? `A guided street food breakfast walk through ${dest}'s morning market. Your local guide explains the stories behind each dish as you move from stall to stall — far better than eating alone.`
    : wantsCulture
    ? `Morning at a heritage craft workshop or artisan studio. Watch traditional techniques up close — many studios welcome visitors and offer hands-on demonstrations.`
    : `Explore ${dest}'s morning market at its most vibrant: locals shop here daily for fresh produce. Arrive by 8am for the full sensory experience.`

  const afternoon = wantsCulture
    ? isLuxury
      ? `Private cooking class: a celebrated local chef guides you through preparing 4–5 signature dishes of ${dest}, including a market tour and wine-paired lunch.`
      : isBudget
      ? `Join a budget-friendly group cooking class — you'll prepare 2–3 local dishes and eat everything you make. Book at least 2 days ahead.`
      : `Group cooking class: prepare traditional dishes from ${dest}'s cuisine, eat what you cook, and leave with recipes. Book in advance — popular classes fill fast.`
    : wantsShopping
    ? `Afternoon in the artisan bazaar or craft market. This is where the genuine quality goods live — far better value than anything near the tourist hotels.`
    : `Explore the cultural quarter in depth: local galleries, textile workshops, and the quiet courtyards that most visitors walk right past.`

  const evening = wantsNight
    ? `Start with cocktails at a rooftop bar during happy hour, then move to a lively local restaurant for dinner. End the night exploring ${dest}'s bar district.`
    : isLuxury
    ? `Dinner reservation at ${dest}'s most critically acclaimed restaurant. Book weeks in advance for the best tables — worth every effort.`
    : isBudget
    ? `Dinner at a family-owned local restaurant — plastic chairs, handwritten menus, and extraordinary food at a fraction of the tourist strip prices.`
    : `Dinner featuring ${dest}'s regional cuisine at a well-reviewed restaurant. Order dishes you've never tried — tonight is for culinary adventure.`

  return {
    title: `Food, Culture & Local Life`,
    morning,
    afternoon,
    evening,
    meals: {
      breakfast: wantsFood ? 'Street food breakfast tour (tour cost usually covers this)' : 'Local market café (~$4–10)',
      lunch: wantsCulture ? 'Cooking class lunch (usually included in class cost)' : 'Market stall or hawker centre (~$6–12)',
      dinner: isLuxury ? 'Fine-dining restaurant (~$50–100/person)' : 'Regional restaurant (~$18–35/person)',
    },
    transport: `Mostly walking and local transport. A taxi or ride-share for the cooking class or evening restaurant if it's further out (~$3–12).`,
    tips: wantsCulture
      ? `Cooking classes in popular cities book out weeks ahead — reserve online as soon as your travel dates are confirmed.`
      : `At local markets, a respectful attempt at a few words of the local language opens doors. Prices at craft stalls are usually open to polite negotiation.`,
  }
}

function buildAdventureDay(dest, dayNum, opts) {
  const { travelStyle = 'balanced', interests = [] } = opts
  const isPacked       = travelStyle === 'packed'
  const isLuxury       = travelStyle === 'luxury'
  const wantsPhoto     = interests.includes('photography')

  const morning = isLuxury
    ? `A premium guided adventure — a helicopter tour, private yacht, or bespoke mountain trek with an expert guide. The finest scenery ${dest} has to offer, without the crowds.`
    : isPacked
    ? `Two activities before lunch: a sunrise trek followed immediately by a water or cycling session. Hearty early breakfast essential — no skipping it today.`
    : `Morning guided adventure activity: white-water rafting, mountain cycling, a coastal kayak, or a cultural trek depending on what ${dest} offers. Operators provide all gear and a full safety briefing.`

  const afternoon = wantsPhoto
    ? `Afternoon at a jaw-dropping location that makes for exceptional photography — volcanic crater, rice terrace, or coastal cliff. The physical effort of the morning makes the view feel genuinely earned.`
    : isPacked
    ? `Second afternoon activity — zipline, hot spring visit, or a boat excursion — then back to the hotel to shower before dinner.`
    : `A gentler afternoon to balance the morning's intensity: a scenic boat ride, a visit to a local hot spring, or simply resting at a beautiful spot before heading back.`

  const evening = `A hearty dinner is essential tonight — your body needs refuelling. A local grill restaurant, traditional BBQ spot, or a rich stew place fits perfectly after an active day.`

  return {
    title: `Adventure Day`,
    morning,
    afternoon,
    evening,
    meals: {
      breakfast: 'High-energy hotel breakfast or basecamp breakfast provided by operator',
      lunch: 'Packed lunch from operator or basecamp café (~$8–14)',
      dinner: 'BBQ or grill restaurant (~$15–28/person)',
    },
    transport: `Most adventure operators include pickup and drop-off in the package fee. Confirm the meeting point and exact timing the evening before.`,
    tips: `Verify operator safety credentials before booking — check recent Google and TripAdvisor reviews and confirm equipment is properly maintained. Ensure your travel insurance covers adventure activities.`,
  }
}

function buildRelaxDay(dest, dayNum, opts) {
  const { travelStyle = 'balanced', interests = [] } = opts
  const isLuxury      = travelStyle === 'luxury'
  const isBudget      = travelStyle === 'budget'
  const wantsNight    = interests.includes('nightlife')
  const wantsShopping = interests.includes('shopping')
  const wantsFamily   = interests.includes('family')

  const morning = isLuxury
    ? `A slow, indulgent hotel breakfast followed by a private spa session — deep-tissue massage, traditional body treatment, or a thermal bath. Recovery at its finest.`
    : wantsFamily
    ? `A relaxed morning at a family-friendly attraction: a children's museum, urban park, or interactive science centre that everyone can enjoy without rush.`
    : isBudget
    ? `Sleep in. A late breakfast at a neighbourhood café — good coffee, fresh pastry, no schedule. Free mornings are an underrated form of travel.`
    : `Sleep in. A late breakfast at a café with outdoor seating. No agenda, no pressure — just the pleasure of sitting somewhere new and watching the city move.`

  const afternoon = wantsShopping
    ? `Afternoon in the curated, less-touristy corners of ${dest}: independent boutiques, local design stores, and the kind of market stalls that sell things people actually want.`
    : isBudget
    ? `A free afternoon attraction: a public park, open-air gallery, coastal walk, or a preserved neighbourhood that costs nothing and reveals more about ${dest} than any paid tour.`
    : `A long, slow lunch followed by an afternoon in a café, poolside, or at a local spa. This is the day to read, journal, and simply exist somewhere beautiful.`

  const evening = wantsNight
    ? `Early cocktails at a rooftop bar with panoramic views, then move to the lively bar or club district for a proper night out in ${dest}.`
    : isLuxury
    ? `Return to your favourite restaurant of the trip — the one you've been thinking about since day two. Savour every last mouthful.`
    : `A quiet dinner at a favourite spot from earlier in the trip, or somewhere on the list you haven't tried yet. Tonight is about enjoyment, not novelty.`

  return {
    title: `Rest & Leisure Day`,
    morning,
    afternoon,
    evening,
    meals: {
      breakfast: isLuxury ? 'Leisurely hotel breakfast (~$15–25)' : 'Neighbourhood café at your own pace (~$5–12)',
      lunch: 'Long sit-down lunch — linger and enjoy it (~$18–35/person)',
      dinner: wantsNight ? 'Bar snacks + lively restaurant for dinner' : 'Personal favourite restaurant from the trip',
    },
    transport: `Minimal movement today. Stay close to your accommodation. If you venture further, a short metro ride or leisurely walk covers everything on the agenda.`,
    tips: wantsShopping
      ? `Bring cash for market shopping — many independent vendors don't accept cards. Set a budget before you browse.`
      : `Lower-cost days like this naturally balance out the activity-heavy ones. Use the time to reorganise your bag and plan remaining details for the trip home.`,
  }
}

function buildDepartureDay(dest, dayNum, opts) {
  const { travelStyle = 'balanced' } = opts
  const isLuxury = travelStyle === 'luxury'
  const isPacked = travelStyle === 'packed'

  const morning = isLuxury
    ? `A final unhurried hotel breakfast, knowing the transfer is handled. Use the morning to soak in the last views from your room — the trip deserves a graceful ending.`
    : `Final breakfast in ${dest}. Pack the night before so this morning is stress-free. Check-out is usually 11am; ask the front desk about storing bags if you have time before your transfer.`

  const afternoon = isPacked
    ? `Last-minute city stops: any sights you missed, final souvenirs from a street market (20–40% cheaper than the airport), and one last walk through your favourite neighbourhood.`
    : `Last souvenirs at a city market, a final stroll through your favourite spot, and a sit-down lunch before heading to the airport. Soak in every last moment.`

  const evening = `Transfer to the airport or station. Aim to arrive 2–3 hours before international departure. Enjoy the journey home and start planning the next trip.`

  return {
    title: `Last Morning in ${dest}`,
    morning,
    afternoon,
    evening,
    meals: {
      breakfast: 'Final hotel breakfast',
      lunch: `Last sit-down meal in ${dest} before airport transfer`,
      dinner: 'In-flight or at arrival airport',
    },
    transport: `Hotel to airport/station: allow at least 60–90 minutes including security queues. Pre-book your transfer the evening before.`,
    tips: `Pack bags the night before departure. Take photos of your luggage and hotel check-out receipt for reference. Check your flight status the morning of departure.`,
  }
}

// ─── Attraction helpers ───────────────────────────────────────────────────────

// Keyword sets for interest-based scoring.  Matched against lowercase attraction names.
const INTEREST_KEYWORDS = {
  culture:     ['temple', 'shrine', 'palace', 'museum', 'heritage', 'castle', 'cathedral',
                'mosque', 'church', 'historic', 'fort', 'monument', 'imperial', 'ancient',
                'pagoda', 'ruin', 'theatre', 'opera', 'classical', 'dynasty'],
  museums:     ['museum', 'gallery', 'exhibit', 'art', 'science', 'history', 'national'],
  nature:      ['park', 'garden', 'mountain', 'lake', 'waterfall', 'beach', 'forest',
                'river', 'national', 'volcano', 'reef', 'valley', 'canyon', 'cave', 'bay',
                'island', 'coast', 'wildlife', 'botanical', 'nature', 'trail'],
  photography: ['scenic', 'view', 'tower', 'mountain', 'peak', 'sunset', 'panorama',
                'lake', 'waterfall', 'skyline', 'rooftop', 'terrace'],
  food:        ['market', 'food', 'street', 'bazaar', 'hawker', 'kitchen', 'restaurant',
                'night market', 'floating market'],
  shopping:    ['market', 'mall', 'shopping', 'bazaar', 'street', 'district'],
  adventure:   ['mountain', 'volcano', 'trekking', 'hiking', 'cliff', 'canyon', 'river',
                'jungle', 'rapids'],
  family:      ['zoo', 'aquarium', 'theme park', 'science centre', 'museum', 'park',
                'beach', 'garden'],
}

/**
 * Score an attraction against the user's selected interests.
 * Higher score = better match.  0 = no keyword match.
 */
function scoreAttraction(attraction, interests) {
  if (!interests.length) return 0
  const nameLow = attraction.name.toLowerCase()
  let score = 0
  for (const interest of interests) {
    const keywords = INTEREST_KEYWORDS[interest] ?? []
    for (const kw of keywords) {
      if (nameLow.includes(kw)) score++
    }
  }
  return score
}

/**
 * Sort attractions so interest-matching ones appear first.
 * Stable sort: attractions with equal score keep their original order.
 */
function sortAttractionsByInterest(attractions, interests) {
  if (!interests.length) return [...attractions]
  return [...attractions].sort(
    (a, b) => scoreAttraction(b, interests) - scoreAttraction(a, interests),
  )
}

/**
 * Group attractions by region, returning an array of { region, items[] }.
 * Attractions without a region name go into a final group labelled ''.
 */
function groupAttractionsByRegion(attractions) {
  const groups = new Map()
  const noRegion = []

  for (const a of attractions) {
    const key = (a.region ?? '').trim()
    if (key) {
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(a)
    } else {
      noRegion.push(a)
    }
  }

  const result = []
  for (const [region, items] of groups) result.push({ region, items })
  if (noRegion.length) result.push({ region: '', items: noRegion })
  return result
}

/**
 * Assign attractions to specific day numbers (middle days only).
 *
 * Rules:
 *  • Day 1 (arrival) and the last day (departure, if numDays > 1) are excluded.
 *  • Attractions are grouped by region and distributed so same-region attractions
 *    appear together on the same day where possible.
 *  • At most 3 attractions per day.
 *  • Days that exceed available attractions get no assignment (fall back to generic).
 *
 * @returns {Object}  Map of { dayNumber: attraction[] }
 */
function assignAttractionsToDays(numDays, attractions, interests) {
  const firstMiddle = 2
  const lastMiddle  = numDays > 1 ? numDays - 1 : 1
  const middleDays  = lastMiddle - firstMiddle + 1

  if (middleDays <= 0 || !attractions.length) return {}

  // Sort by interest relevance first, then cluster by region
  const sorted   = sortAttractionsByInterest(attractions, interests)
  const grouped  = groupAttractionsByRegion(sorted)
  const clustered = grouped.flatMap((g) => g.items)

  const MAX_PER_DAY = 3
  const assignment  = {}
  let index = 0

  for (let d = firstMiddle; d <= lastMiddle && index < clustered.length; d++) {
    assignment[d] = []
    for (let i = 0; i < MAX_PER_DAY && index < clustered.length; i++) {
      assignment[d].push(clustered[index++])
    }
  }

  return assignment
}

/**
 * Build a single day card using real attraction data from the database.
 *
 * @param {string}   dest           - Destination display name
 * @param {number}   dayNum
 * @param {Array}    dayAttractions - 1–3 attraction objects assigned to this day
 * @param {object}   opts           - Form options (travelStyle, transport, etc.)
 */
function buildAttractionDay(dest, dayNum, dayAttractions, opts) {
  const {
    travelStyle  = 'balanced',
    transport    = 'mixed',
  } = opts

  const isPacked  = travelStyle === 'packed'
  const isRelaxed = travelStyle === 'relaxed'
  const isLuxury  = travelStyle === 'luxury'

  const [a1, a2, a3] = dayAttractions
  const r1 = a1.region || dest
  const r2 = a2?.region || ''

  // ── Title ──────────────────────────────────────────────────────────────────
  const uniqueRegions = [...new Set(dayAttractions.map((a) => a.region).filter(Boolean))]
  let title
  if (uniqueRegions.length === 1) {
    title = `Exploring ${uniqueRegions[0]} — ${a1.name}${a2 ? ' & more' : ''}`
  } else if (a2) {
    title = `${a1.name} & ${a2.name}`
  } else {
    title = `Visiting ${a1.name}`
  }

  // ── Morning (first attraction) ─────────────────────────────────────────────
  const morning = isPacked
    ? `Beat the crowds with an early arrival at ${a1.name}${a1.region ? ` in ${r1}` : ''}. This is one of ${dest}'s standout highlights — explore thoroughly before the midday rush.`
    : isLuxury
    ? `A private guided visit to ${a1.name}${a1.region ? ` in ${r1}` : ''} — expert commentary, skip-the-queue access, and full freedom to linger in the areas that captivate you most.`
    : isRelaxed
    ? `A relaxed morning at ${a1.name}${a1.region ? ` in ${r1}` : ''}. No rush — take your time absorbing the atmosphere, grab a coffee nearby, and move at your own pace.`
    : `Start the day at ${a1.name}${a1.region ? ` in ${r1}` : ''}. Arrive early for shorter queues and the best light. Allow at least 1–2 hours to explore properly.`

  // ── Afternoon (second attraction or nearby wander) ─────────────────────────
  const crossRegion = a2 && r2 && r2 !== r1
  const afternoon = a2
    ? isPacked
      ? `Push straight to ${a2.name}${crossRegion ? ` in ${r2}` : ''} after lunch — back-to-back sightseeing keeps the momentum going in ${dest}.`
      : `After lunch, make your way to ${a2.name}${crossRegion ? ` in the ${r2} area` : ''}. Spend the afternoon here at a comfortable pace — there's no need to rush.`
    : isRelaxed
    ? `A slow afternoon in the area around ${r1} — browse local shops, find a shaded café, and let the neighbourhood reveal itself.`
    : `Explore the streets surrounding ${a1.name}. The area around ${r1} usually holds neighbourhood gems — cafés, local markets, and quieter corners most visitors miss.`

  // ── Evening (third attraction or a gentle close) ────────────────────────────
  const evening = a3
    ? `End the day at ${a3.name}${a3.region && a3.region !== r1 ? ` in ${a3.region}` : ''} — best appreciated in the softer evening light before heading to dinner.`
    : isRelaxed
    ? `Back to the city centre for a quiet dinner. Pick a neighbourhood restaurant that caught your eye earlier — tonight is for comfort and reflection.`
    : `Return to base for dinner. Today covered some of ${dest}'s finest ground — a well-earned meal at a local restaurant rounds it off perfectly.`

  // ── Meals ──────────────────────────────────────────────────────────────────
  const meals = {
    breakfast: 'Hotel breakfast or a nearby café before heading out',
    lunch: `Quick lunch close to ${a1.name} — a local café or food stall keeps the day moving (~$8–15)`,
    dinner: isLuxury
      ? `Fine-dining restaurant near ${uniqueRegions[0] || dest} (~$50–100/person)`
      : `Restaurant in ${uniqueRegions[0] || dest} or back at your accommodation area (~$15–25/person)`,
  }

  // ── Transport ──────────────────────────────────────────────────────────────
  const attrList = dayAttractions.map((a) => a.name).join(' → ')
  const transportStr = transport === 'walking'
    ? `Check walking distances for ${attrList} in advance — some stretches may need a short bus or tram ride.`
    : transport === 'public'
    ? `Metro or bus links ${attrList}. Check the local transit app the night before for the fastest route.`
    : `Walking + short taxi/ride-share hops: ${attrList}. Budget ~$5–15 for local transport today.`

  // ── Tips ───────────────────────────────────────────────────────────────────
  const tips = `Pre-book entry tickets for ${a1.name} — popular attractions regularly sell out days in advance. Online booking often skips queues entirely, saving 45–90 minutes during peak season.`

  return { title, morning, afternoon, evening, meals, transport: transportStr, tips }
}

// ─── Day scheduler ────────────────────────────────────────────────────────────

function buildDays(dest, numDays, opts) {
  const interests   = opts.interests ?? opts.activities ?? []
  const attractions = opts.attractions ?? []   // real DB attractions (may be empty)
  const {
    travelStyle   = 'balanced',
    accommodation = 'mid',
    budget        = 1000,
    sym           = '$',
    currency      = 'USD',
  } = opts

  // Compute budget level for meal-cost adjustments throughout the day cards
  const budgetTier  = classifyBudgetTier(budget, numDays, currency)
  const budgetLevel = deriveBudgetLevel(travelStyle, budgetTier)
  // Merge budgetLevel + sym back so day builders can reference them
  const optsWithBudget = { ...opts, budgetLevel, sym }

  const wantsAdventure = interests.includes('adventure')
  const wantsFood      = interests.includes('food') || interests.includes('nightlife')
  const wantsNature    = interests.includes('nature') || interests.includes('photography')
  const wantsCulture   = interests.includes('culture') || interests.includes('museums')

  // Generic rotation pool (used when no DB attraction is assigned to a day)
  const pool = ['city']
  if (wantsNature || wantsAdventure) pool.push('nature')
  if (wantsFood || wantsCulture)     pool.push('foodculture')
  if (wantsAdventure)                pool.push('adventure')
  if (!pool.includes('nature'))      pool.push('nature')
  if (!pool.includes('foodculture')) pool.push('foodculture')
  pool.push('relax')

  // Assign real attractions to specific day numbers
  const attractionAssignment = attractions.length > 0
    ? assignAttractionsToDays(numDays, attractions, interests)
    : {}

  const days = []

  for (let d = 1; d <= numDays; d++) {
    let dayBase
    let activityLevel = 'moderate'

    if (d === 1) {
      // Arrival day — always generic
      dayBase = buildArrivalDay(dest, optsWithBudget)
      activityLevel = 'light'
    } else if (d === numDays && numDays > 1) {
      // Departure day — always generic
      dayBase = buildDepartureDay(dest, d, optsWithBudget)
      activityLevel = 'light'
    } else {
      const dayAttractions = attractionAssignment[d] ?? []

      if (dayAttractions.length > 0) {
        // ── Real-attraction day ──────────────────────────────────────────────
        dayBase       = buildAttractionDay(dest, d, dayAttractions, optsWithBudget)
        activityLevel = travelStyle === 'packed' ? 'active' : 'moderate'
      } else {
        // ── Generic fallback day ─────────────────────────────────────────────
        const slot  = (d - 2) % pool.length
        const theme = pool[slot]

        if (theme === 'city') {
          dayBase = buildCityDay(dest, d, optsWithBudget)
          activityLevel = travelStyle === 'packed' ? 'active' : 'moderate'
        } else if (theme === 'nature') {
          dayBase = buildNatureDay(dest, d, optsWithBudget)
          activityLevel = 'active'
        } else if (theme === 'foodculture') {
          dayBase = buildFoodCultureDay(dest, d, optsWithBudget)
          activityLevel = 'moderate'
        } else if (theme === 'adventure') {
          dayBase = buildAdventureDay(dest, d, optsWithBudget)
          activityLevel = 'active'
        } else {
          dayBase = buildRelaxDay(dest, d, optsWithBudget)
          activityLevel = 'light'
        }
      }
    }

    // Apply budget-level meal-cost normalisation
    dayBase = applyBudgetToMeals(dayBase, budgetLevel, sym)

    dayBase.estimatedCost = dailyCostStr(sym, budget, numDays, accommodation, activityLevel)
    days.push({ dayNumber: d, ...dayBase })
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
      bestFor: "Budget-conscious travellers who don't want to compromise on location",
      rating: 4.2,
    },
  ]
}

function priceRange(accommodation, multiplier = 1) {
  const bases = {
    hostel:    [8,   20],
    budget:    [30,  55],
    mid:       [60,  100],
    luxury:    [150, 280],
    apartment: [50,  90],
    resort:    [200, 400],
    boutique:  [90,  160],
  }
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

function buildFoodHighlights(dest, budgetLevel = 'medium') {
  if (budgetLevel === 'low') {
    return [
      `Focus on ${dest}'s street food stalls and local hawker centres — the cheapest and most authentic meals in any city.`,
      `Set lunch menus at sit-down restaurants offer the same kitchen at 30–50% less than dinner prices — always worth prioritising.`,
      `Self-catering breakfast from a supermarket or morning market can save significant money across a multi-day trip.`,
      `Free walking tours (tip-based) often reveal the best local food spots that guidebooks never list.`,
      `Ask locals where they eat rather than following tourist restaurant guides — the gap in price and quality is always dramatic.`,
    ]
  }
  if (budgetLevel === 'high') {
    return [
      `Reserve ${dest}'s top-rated restaurants well in advance — the best tables at acclaimed spots book out weeks ahead.`,
      `A private food tour with a local guide unlocks dishes and neighbourhoods that standard tourist itineraries miss entirely.`,
      `Pair fine-dining reservations with a visit to ${dest}'s local food market first — the context makes tasting menus far richer.`,
      `Ask your hotel concierge for a personal dining recommendation; luxury properties maintain relationships with the city's top chefs.`,
      `Wine and beverage pairing significantly elevates a tasting menu — ask your sommelier to customise for your preferences and budget.`,
    ]
  }
  // medium (default)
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

function buildTransportInfo(dest, transport = 'mixed') {
  const withinCity = {
    public:  `${dest} is well-served by public transport — metro, bus, and tram lines cover most attractions. Download the local transit app for live schedules and buy a day pass on arrival to save 20–30% vs. single-ride fares.`,
    walking: `${dest}'s main sights are walkable from the city centre. Wear comfortable shoes and download an offline map (Google Maps or Maps.me). For longer stretches, a local bus or tram is a good backup.`,
    driving: `Renting a car gives you the flexibility to explore ${dest} on your own schedule. Book in advance, confirm local driving rules, and check parking availability near key attractions.`,
    mixed:   `Most areas of ${dest} are accessible by public transport (metro, bus, or tram). Download the local transit app for real-time schedules. Ride-hailing apps (Grab, Uber, local equivalents) are convenient and price-transparent.`,
  }

  const dayTrips = {
    public:  `Public buses and trains link ${dest} to nearby towns and attractions. Check timetables the night before and book tickets in advance for popular routes to avoid sell-outs.`,
    walking: `Some day trips from ${dest} can be done on foot or by short transit hop. For longer destinations, joining a guided tour is the easiest option without a car.`,
    driving: `Having a car makes day trips from ${dest} straightforward. Use Google Maps offline and keep local emergency numbers saved in case of a breakdown.`,
    mixed:   `For day trips outside ${dest}, compare renting a car (flexibility) vs. joining a guided tour (convenience, social). Shared minivan tours often hit the same spots at a fraction of the cost of private hire.`,
  }

  return {
    fromAirport: `Research pre-booked airport transfers before landing in ${dest} — official taxis or shuttle buses are safer than unregistered drivers. Compare prices online the day before.`,
    withinCity:  withinCity[transport] ?? withinCity.mixed,
    dayTrips:    dayTrips[transport]   ?? dayTrips.mixed,
    moneyTip:    `Buy a local transit card or day pass on arrival — they typically offer 20–30% savings over single-ride fares. Even if you plan to drive, a transit card is handy for city-centre days when parking is scarce.`,
  }
}

// ─── Master builder ───────────────────────────────────────────────────────────

function buildMockItinerary(params, plannerData = null) {
  const {
    destination   = 'your destination',
    days          = 5,
    budget        = '',
    currency      = 'USD',
    travelStyle   = 'balanced',
    transport     = 'mixed',
    // Accept `interests` (new) with `activities` as legacy fallback.
    interests:    rawInterests,
    activities:   rawActivities,
    avoid         = '',
    accommodation = 'mid',
    startingCity  = '',
    startDate     = '',
    freePrompt    = '',
  } = params

  const interests   = rawInterests ?? rawActivities ?? []
  // Real DB attractions (may be empty if country has no Supabase data)
  const dbAttractions = plannerData?.attractions ?? []

  const dest    = destination.trim() || 'your destination'
  const numDays = Math.max(1, Math.min(30, parseInt(days, 10) || 5))
  // Default to 1000 when no budget is provided so the breakdown is still useful.
  const budgetN   = budget !== '' && budget !== null ? parseFloat(budget) || 1000 : 1000
  const sym       = CURRENCY_SYMBOLS[currency] || '$'
  const hasBudget = budget !== '' && budget !== null && budget !== undefined && String(budget).trim() !== ''

  // Budget tier and derived level
  const budgetTier  = hasBudget ? classifyBudgetTier(budgetN, numDays, currency) : 'medium'
  const budgetLevel = deriveBudgetLevel(travelStyle, budgetTier)

  // Restrictions note — shown prominently when the user has entered avoid text
  const restrictionsNote = avoid.trim()
    ? `This plan considers your restrictions: ${avoid.trim()}.`
    : null

  // Real hotels from plannerData — top 3 by rating, must have a name
  const rawHotels  = plannerData?.hotels ?? []
  const realHotels = rawHotels
    .filter((h) => h.name)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 3)

  // Derive pace from travelStyle; fall back to explicit `pace` param (legacy).
  const derivedPace = STYLE_PACE[travelStyle] ?? params.pace ?? 'balanced'

  // Build labels
  const styleLabel     = STYLE_LABEL[travelStyle] || 'Traveller'
  const paceLabel      = PACE_LABEL[derivedPace] || 'Balanced'
  const accomLabel     = ACCOMMODATION_LABEL[accommodation] || 'Mid-range Hotels'
  const transportLabel = TRANSPORT_LABEL[transport] || 'Mixed'
  const interestsText  = interests.length
    ? interests.join(', ')
    : 'sightseeing, culture, food'

  const summary =
    `Your ${numDays}-day ${dest} itinerary is designed for ${styleLabel.toLowerCase()} travel ` +
    `at a ${paceLabel.toLowerCase()} pace, getting around primarily by ${transportLabel.toLowerCase()}. ` +
    (hasBudget
      ? `With a total budget of ${sym}${budgetN.toLocaleString()} (${currency}), `
      : '') +
    `we've prioritised ${interestsText} and recommended ${accomLabel.toLowerCase()}.` +
    (avoid ? ` Activities and situations involving ${avoid} have been avoided throughout.` : '') +
    (startingCity ? ` Your journey begins from ${startingCity}.` : '') +
    (freePrompt ? ` Additional preferences have been incorporated from your custom request.` : '')

  const highlights = [
    `${numDays} unforgettable days in ${dest}`,
    `${styleLabel} style — ${paceLabel.toLowerCase()} pace`,
    hasBudget ? `${sym}${budgetN.toLocaleString()} ${currency} total budget` : 'Budget-flexible itinerary',
    `Getting around: ${transportLabel}`,
    `Hotel, food & transport tips included`,
  ]

  return {
    destination,
    days:             numDays,
    budget:           hasBudget ? `${sym}${budgetN.toLocaleString()} ${currency}` : 'Flexible',
    hasBudget,
    travelStyle:      styleLabel,
    pace:             paceLabel,
    accommodation:    accomLabel,
    accommodationKey: accommodation,
    accommodationPriceRange: priceRange(accommodation),
    transport:        transportLabel,
    interests,          // raw array for badge display
    currency,
    sym,
    summary,
    highlights,
    itinerary: buildDays(dest, numDays, {
      interests,
      travelStyle,
      pace: derivedPace,
      accommodation,
      transport,
      budget: budgetN,
      sym,
      currency,
      attractions: dbAttractions,   // real DB attractions; empty [] = generic fallback
    }),
    // Inform the UI whether real DB data was used
    usingRealAttractions: dbAttractions.length > 0,
    dataNote: dbAttractions.length === 0
      ? 'This itinerary uses general suggestions because detailed attractions are not available yet.'
      : null,
    restrictionsNote,
    realHotels,
    budgetBreakdown:  buildBudget(budgetN, currency, numDays, accommodation),
    foodHighlights:   buildFoodHighlights(dest, budgetLevel),
    safetyNotes:      buildSafetyNotes(dest),
    transportInfo:    buildTransportInfo(dest, transport),
    bestTimeNote:     `Research the best season to visit ${dest} for your preferred activities. Peak tourist season means crowded attractions; shoulder season often offers the best balance of good weather and fewer crowds.`,
    generatedAt:      new Date().toLocaleString(),
  }
}
