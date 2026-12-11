// ─── POST /api/generate-itinerary ─────────────────────────────────────────────
//
// Vercel serverless function — runs on Node.js, never in the browser.
// OPENAI_API_KEY is read from the server environment; it is never sent to
// the client and will not appear in the built frontend bundle.
//
// Deploy checklist:
//   1. Set OPENAI_API_KEY in your Vercel project environment variables.
//   2. Do NOT prefix with VITE_ — that would expose it to the browser.
//   3. For local testing run:  vercel dev  (not vite dev).

// ─── Input limits ─────────────────────────────────────────────────────────────

const MAX_DAYS          = 30
const MAX_ATTRACTIONS   = 20
const MAX_REGIONS       = 10
const MAX_RESTRICT_CHARS = 500
const OPENAI_TIMEOUT_MS = 28_000

// ─── Cost-controlled model config ────────────────────────────────────────────

const MODEL      = 'gpt-4o-mini'
const hasText = (value) => typeof value === 'string' && value.trim().length > 0
const boundedText = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : ''

function namedList(value, limit) {
  if (!Array.isArray(value)) return []
  return value.slice(0, limit).map((item) => boundedText(typeof item === 'string' ? item : item?.name, 120)).filter(Boolean)
}

// Verify every field rendered by a day card before reporting AI generation as successful.
function validPlan(plan, days) {
  const textFields = (object, keys) => keys.every((key) => hasText(object?.[key]))
  return hasText(plan?.summary) && Array.isArray(plan.days) && plan.days.length === days &&
    plan.days.every((day, index) => day?.day === index + 1 &&
      textFields(day, ['title', 'morning', 'afternoon', 'evening', 'transport', 'estimatedCost', 'tips']) &&
      textFields(day.meals, ['breakfast', 'lunch', 'dinner']) &&
      (day.stops == null || (Array.isArray(day.stops) && day.stops.every(hasText)))) &&
    Array.isArray(plan.budgetBreakdown) && plan.budgetBreakdown.length > 0 &&
    plan.budgetBreakdown.every((item) => textFields(item, ['category', 'amount', 'note']) &&
      Number.isFinite(item.percentage) && item.percentage >= 0 && item.percentage <= 100) &&
    Array.isArray(plan.foodHighlights) && plan.foodHighlights.every(hasText) &&
    textFields(plan.transportInfo, ['fromAirport', 'withinCity', 'dayTrips', 'moneyTip']) &&
    [plan.seasonalAdvice, plan.bestTimeNote].every((value) => value == null || hasText(value))
}

// ─── Handler ──────────────────────────────────────────────────────────────────

export default async function handler(req, res) {
  // Only accept POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  // API key guard — fail fast so the frontend can fall back immediately
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return res.status(503).json({ error: 'AI service not configured.' })
  }

  // ── Parse & validate body ───────────────────────────────────────────────
  const body = req.body ?? {}

  const destination = boundedText(body.destination, 150)
  const budgetCurrency = /^[A-Z]{3}$/.test(body.budgetCurrency) ? body.budgetCurrency : 'USD'
  const travelStyle = boundedText(body.travelStyle, 60)
  const transportPreference = boundedText(body.transportPreference, 60) || 'mixed'
  const accommodationPreference = boundedText(body.accommodationPreference, 60) || 'mid'
  const restrictions = boundedText(body.restrictions, MAX_RESTRICT_CHARS)
  const startingCity = boundedText(body.startingCity, 150)
  const startDate = /^\d{4}-\d{2}-\d{2}$/.test(body.startDate) ? body.startDate : ''
  const customInstructions = boundedText(body.freePrompt, 1000)
  const language = boundedText(body.language, 24) || 'en'
  const numDays = Number(body.days ?? 5)
  const budgetAmount = body.budgetAmount == null ? null : Number(body.budgetAmount)

  if (!destination || !Number.isInteger(numDays) || numDays < 1 || numDays > MAX_DAYS ||
      (budgetAmount !== null && (!Number.isFinite(budgetAmount) || budgetAmount <= 0))) {
    return res.status(400).json({ error: 'Enter a destination, 1–30 whole days and a positive optional budget.' })
  }
  const interests = namedList(body.interests, 12)
  const attractionNames = namedList(body.plannerData?.attractions, MAX_ATTRACTIONS).join(', ')
  const regionNames = namedList(body.plannerData?.regions, MAX_REGIONS).join(', ')

  const budgetStr = budgetAmount
    ? `${budgetAmount.toLocaleString()} ${budgetCurrency}`
    : `flexible (${budgetCurrency})`

  const interestsText = interests.length ? interests.join(', ') : 'sightseeing, culture, food'

  const evidence = body.plannerData?.evidence
  const weather = evidence?.weather
  const route = evidence?.transport
  const season = evidence?.season
  const numberOrNull = (value) => Number.isFinite(value) ? value : null
  const tripFacts = {
    weatherStatus: boundedText(weather?.status, 50),
    forecastLocation: boundedText(weather?.location, 120),
    forecast: Array.isArray(weather?.days) ? weather.days.slice(0, MAX_DAYS).map((day) => ({
      date: boundedText(day?.date, 10), lowC: numberOrNull(day?.minC),
      highC: numberOrNull(day?.maxC), rainPct: numberOrNull(day?.rainPct),
    })) : [],
    routeStatus: boundedText(route?.status, 50),
    routeFrom: boundedText(route?.from, 120),
    routeTo: boundedText(route?.to, 120),
    routeMode: boundedText(route?.mode, 40),
    routeKm: numberOrNull(route?.distanceKm),
    routeMinutes: numberOrNull(route?.durationMinutes),
    season: boundedText(season?.summary, 500),
  }

  // ISO codes distinguish currencies that share a symbol.
  const sym = budgetCurrency + ' '

  // ── Build prompt ────────────────────────────────────────────────────────
  const systemPrompt =
    'You are an expert travel planner. ' +
    'Return ONLY a valid JSON object — no markdown, no prose, no code fences.'

  const userPrompt = buildPrompt({
    destination, numDays, budgetStr, travelStyle, interestsText,
    transportPreference, accommodationPreference, restrictions,
    attractionNames, regionNames, sym, startingCity, startDate, customInstructions, language, tripFacts,
  })

  // ── Call OpenAI ─────────────────────────────────────────────────────────
  let openAiResponse
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), OPENAI_TIMEOUT_MS)
  try {
    const fetchRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        Authorization:   `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model:           MODEL,
        max_tokens:      Math.min(12_000, 1200 + numDays * 360),
        temperature:     0.7,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user',   content: userPrompt   },
        ],
      }),
      signal: controller.signal,
    })

    if (!fetchRes.ok) {
      if (fetchRes.status === 429) {
        return res.status(429).json({ error: 'AI rate limit reached. Please try again in a moment.' })
      }
      if (fetchRes.status === 401 || fetchRes.status === 403) {
        return res.status(503).json({ error: 'AI service authentication failed.' })
      }
      return res.status(502).json({ error: 'The itinerary provider could not complete the request.' })
    }

    openAiResponse = await fetchRes.json()
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: 'AI request timed out.' })
    }
    return res.status(502).json({ error: 'Could not reach AI service.' })
  } finally {
    clearTimeout(timeoutId)
  }

  // ── Parse response ──────────────────────────────────────────────────────
  const content = openAiResponse?.choices?.[0]?.message?.content ?? ''
  if (!content) {
    return res.status(502).json({ error: 'Empty response from AI service.' })
  }

  try {
    const parsed = JSON.parse(content)
    if (!validPlan(parsed, numDays)) {
      return res.status(502).json({ error: 'AI returned an incomplete itinerary.' })
    }
    return res.status(200).json(parsed)
  } catch {
    return res.status(502).json({ error: 'AI returned invalid JSON.' })
  }
}

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildPrompt({
  destination, numDays, budgetStr, travelStyle, interestsText,
  transportPreference, accommodationPreference, restrictions,
  attractionNames, regionNames, sym, startingCity, startDate, customInstructions, language, tripFacts,
}) {
  const attractionHint = attractionNames
    ? `\n- Known local attractions (incorporate some): ${attractionNames}`
    : ''
  const regionHint = regionNames
    ? `\n- Areas/regions to include: ${regionNames}`
    : ''
  const restrictionHint = restrictions
    ? `\n- Avoid: ${restrictions}`
    : ''

  return `Create a ${numDays}-day travel itinerary for ${destination}.

Trip parameters:
- Budget: ${budgetStr}
- Travel style: ${travelStyle || 'balanced'}
- Transport: ${transportPreference}
- Accommodation: ${accommodationPreference}
- Interests: ${interestsText}${restrictionHint}${attractionHint}${regionHint}
- Starting location: ${startingCity || 'unspecified'}
- Start date: ${startDate || 'flexible'}
- Retrieved conditions and route data: ${JSON.stringify(tripFacts)}
- Use these facts only where available for the stated dates and locations. Plan outdoor activities around the available forecast, allow time for long transfers, and identify details the traveler should verify.
- Traveler requests: ${customInstructions || 'none'}
- Write all descriptive text in the requested language (${language}). Keep known attraction names exactly as provided in the stops array.
- Keep daily travel realistic for the requested transport. Group nearby visits and avoid presenting unverified schedules or availability as confirmed.
- Use concise phrases for longer trips and express all prices in ${sym.trim()}.

Return a JSON object with EXACTLY these fields (all required):

{
  "summary": "<2-3 sentence trip overview>",
  "seasonalAdvice": "<best time to visit and weather note>",
  "days": [
    {
      "day": 1,
      "title": "<theme for the day>",
      "stops": ["<known attraction name in visiting order, or use an empty array>"],
      "morning": "<morning activity, 1-2 sentences>",
      "afternoon": "<afternoon activity, 1-2 sentences>",
      "evening": "<evening activity, 1-2 sentences>",
      "meals": {
        "breakfast": "<option with approximate cost>",
        "lunch": "<option with approximate cost>",
        "dinner": "<option with approximate cost>"
      },
      "transport": "<how to get around today>",
      "estimatedCost": "<${sym}XX–XX/person>",
      "tips": "<one practical traveller tip>"
    }
  ],
  "budgetBreakdown": [
    { "category": "Accommodation", "amount": "${sym}XXX", "percentage": 35, "note": "<nights × nightly rate>" },
    { "category": "Food & Dining", "amount": "${sym}XXX", "percentage": 25, "note": "<daily food budget>" },
    { "category": "Activities",    "amount": "${sym}XXX", "percentage": 20, "note": "<entrance fees, tours>" },
    { "category": "Transport",     "amount": "${sym}XXX", "percentage": 15, "note": "<local transport>" },
    { "category": "Miscellaneous", "amount": "${sym}XXX", "percentage": 5,  "note": "<souvenirs, tips>" }
  ],
  "foodHighlights": [
    "<dining tip 1>", "<dining tip 2>", "<dining tip 3>", "<dining tip 4>", "<dining tip 5>"
  ],
  "transportInfo": {
    "fromAirport": "<airport arrival instructions>",
    "withinCity":  "<local transport tips>",
    "dayTrips":    "<day trip options>",
    "moneyTip":    "<transport money-saving tip>"
  },
  "bestTimeNote": "<seasonal travel advice>"
}

Produce exactly ${numDays} day objects. Percentages in budgetBreakdown must sum to 100.`
}
