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

const MAX_DAYS          = 14
const MAX_ATTRACTIONS   = 20
const MAX_REGIONS       = 10
const MAX_RESTRICT_CHARS = 500
const OPENAI_TIMEOUT_MS = 28_000   // just under Vercel's 30 s hobby limit

// ─── Cost-controlled model config ────────────────────────────────────────────

const MODEL      = 'gpt-4o-mini'
const MAX_TOKENS = 4000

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

  const destination            = String(body.destination ?? '').trim()
  const budgetCurrency         = String(body.budgetCurrency ?? 'USD').trim()
  const travelStyle            = String(body.travelStyle ?? '').trim()
  const transportPreference    = String(body.transportPreference ?? 'mixed').trim()
  const accommodationPreference = String(body.accommodationPreference ?? 'mid').trim()
  const restrictions           = String(body.restrictions ?? '').slice(0, MAX_RESTRICT_CHARS)
  const interests              = Array.isArray(body.interests) ? body.interests : []
  const numDays                = Math.max(1, Math.min(MAX_DAYS, parseInt(body.days, 10) || 5))
  const budgetAmount           = parseFloat(body.budgetAmount) || null

  if (!destination) {
    return res.status(400).json({ error: 'Destination is required.' })
  }

  // Trim plannerData to avoid ballooning the prompt
  const rawAttractions = (body.plannerData?.attractions ?? []).slice(0, MAX_ATTRACTIONS)
  const rawRegions     = (body.plannerData?.regions     ?? []).slice(0, MAX_REGIONS)

  const attractionNames = rawAttractions
    .map((a) => (typeof a === 'string' ? a : a.name ?? ''))
    .filter(Boolean)
    .join(', ')

  const regionNames = rawRegions
    .map((r) => (typeof r === 'string' ? r : r.name ?? r))
    .filter(Boolean)
    .join(', ')

  const budgetStr = budgetAmount
    ? `${budgetAmount.toLocaleString()} ${budgetCurrency}`
    : `flexible (${budgetCurrency})`

  const interestsText = interests.length ? interests.join(', ') : 'sightseeing, culture, food'

  // Currency symbol for price hints in the prompt
  const SYM_MAP = { USD:'$', EUR:'€', GBP:'£', AUD:'A$', CAD:'C$', JPY:'¥', SGD:'S$', CHF:'CHF' }
  const sym = SYM_MAP[budgetCurrency] ?? '$'

  // ── Build prompt ────────────────────────────────────────────────────────
  const systemPrompt =
    'You are an expert travel planner. ' +
    'Return ONLY a valid JSON object — no markdown, no prose, no code fences.'

  const userPrompt = buildPrompt({
    destination, numDays, budgetStr, travelStyle, interestsText,
    transportPreference, accommodationPreference, restrictions,
    attractionNames, regionNames, sym,
  })

  // ── Call OpenAI ─────────────────────────────────────────────────────────
  let openAiResponse
  try {
    const controller = new AbortController()
    const timeoutId  = setTimeout(() => controller.abort(), OPENAI_TIMEOUT_MS)

    const fetchRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        Authorization:   `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model:           MODEL,
        max_tokens:      MAX_TOKENS,
        temperature:     0.7,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user',   content: userPrompt   },
        ],
      }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!fetchRes.ok) {
      const errBody = await fetchRes.json().catch(() => ({}))
      const message = errBody.error?.message ?? `OpenAI HTTP ${fetchRes.status}`

      if (fetchRes.status === 429) {
        return res.status(429).json({ error: 'AI rate limit reached. Please try again in a moment.' })
      }
      if (fetchRes.status === 401 || fetchRes.status === 403) {
        return res.status(503).json({ error: 'AI service authentication failed.' })
      }
      return res.status(502).json({ error: message })
    }

    openAiResponse = await fetchRes.json()
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: 'AI request timed out.' })
    }
    return res.status(502).json({ error: 'Could not reach AI service.' })
  }

  // ── Parse response ──────────────────────────────────────────────────────
  const content = openAiResponse.choices?.[0]?.message?.content ?? ''
  if (!content) {
    return res.status(502).json({ error: 'Empty response from AI service.' })
  }

  try {
    const parsed = JSON.parse(content)
    return res.status(200).json(parsed)
  } catch {
    return res.status(502).json({ error: 'AI returned invalid JSON.' })
  }
}

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildPrompt({
  destination, numDays, budgetStr, travelStyle, interestsText,
  transportPreference, accommodationPreference, restrictions,
  attractionNames, regionNames, sym,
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

Return a JSON object with EXACTLY these fields (all required):

{
  "summary": "<2-3 sentence trip overview>",
  "seasonalAdvice": "<best time to visit and weather note>",
  "days": [
    {
      "day": 1,
      "title": "<theme for the day>",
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
