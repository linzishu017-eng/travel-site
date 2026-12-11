import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'
import generateItinerary from '../api/generate-itinerary.js'

const originalKey = process.env.OPENAI_API_KEY
const originalFetch = globalThis.fetch

beforeEach(() => {
  process.env.OPENAI_API_KEY = 'test-only'
  globalThis.fetch = async () => { throw new Error('Unexpected network call') }
})

afterEach(() => {
  if (originalKey === undefined) delete process.env.OPENAI_API_KEY
  else process.env.OPENAI_API_KEY = originalKey
  globalThis.fetch = originalFetch
})

async function request(body, method = 'POST') {
  const response = {
    status(code) { this.statusCode = code; return this },
    json(value) { this.payload = value; return this },
  }
  await generateItinerary({ method, body }, response)
  return response
}

function examplePlan(count) {
  return {
    summary: 'Visit local markets.',
    days: Array.from({ length: count }, (_, index) => ({
      day: index + 1, title: 'Market day', stops: ['Central Market'],
      morning: 'Visit the market.', afternoon: 'Explore the museum.', evening: 'Try a local dinner.',
      meals: { breakfast: 'Toast', lunch: 'Rice', dinner: 'Noodles' },
      transport: 'Walk', estimatedCost: 'MYR 100', tips: 'Check opening hours.',
    })),
    budgetBreakdown: [{ category: 'Activities', amount: 'MYR 100', percentage: 100, note: 'Admission' }],
    foodHighlights: ['Noodles'], seasonalAdvice: 'Pack a light jacket.',
    transportInfo: { fromAirport: 'Rail', withinCity: 'Walk', dayTrips: 'Bus', moneyTip: 'Compare passes.' },
  }
}

function providerReply(content) {
  return { ok: true, json: async () => ({ choices: [{ message: { content } }] }) }
}

test('the provider receives the requested dates, origin, language, restrictions and trip evidence', async () => {
  const plan = examplePlan(30)
  let prompt
  globalThis.fetch = async (_, options) => {
    prompt = JSON.parse(options.body).messages[1].content
    return providerReply(JSON.stringify(plan))
  }
  const result = await request({
    destination: 'Kuala Lumpur', days: 30, budgetCurrency: 'MYR', budgetAmount: 3000,
    interests: ['food'], startingCity: 'Penang', startDate: '2027-01-01', language: 'zh',
    restrictions: 'No shellfish', freePrompt: 'Include a cooking class',
    plannerData: { attractions: [{ name: 'Central Market' }], evidence: {
      weather: { status: 'forecast', location: 'Kuala Lumpur', days: [
        { date: '2027-01-01', minC: 22, maxC: 30, rainPct: 80 },
      ] },
      transport: { status: 'estimated', from: 'Penang', to: 'Kuala Lumpur', mode: 'driving', distanceKm: 350, durationMinutes: 260 },
    } },
  })
  assert.equal(result.statusCode, 200)
  assert.deepEqual(result.payload, plan)
  for (const expected of ['Penang', '2027-01-01', 'MYR', '(zh)', 'No shellfish', 'Include a cooking class',
    'Central Market', '"lowC":22', '"highC":30', '"rainPct":80', '"routeMinutes":260']) {
    assert.ok(prompt.includes(expected), expected)
  }
})

test('truncated or malformed plans cannot reach the client as successful AI output', async () => {
  const malformed = examplePlan(2)
  malformed.days[0].meals.dinner = { text: 'invalid object' }
  for (const content of ['invalid json', '{}', JSON.stringify(examplePlan(1)), JSON.stringify(malformed)]) {
    globalThis.fetch = async () => providerReply(content)
    assert.equal((await request({ destination: 'Italy', days: 2 })).statusCode, 502)
  }
})

test('invalid days or budgets fail validation before a provider call', async () => {
  for (const body of [{ days: 0 }, { days: 31 }, { days: 2.5 }, { budgetAmount: -1 }]) {
    assert.equal((await request({ destination: 'Italy', ...body })).statusCode, 400)
  }
  assert.equal((await request({ destination: '' })).statusCode, 400)
})

test('the API gives usable failure responses when the provider is unavailable', async () => {
  const body = { destination: 'Italy', days: 1 }
  globalThis.fetch = async () => ({ ok: false, status: 429 })
  assert.equal((await request(body)).statusCode, 429)
  globalThis.fetch = async () => { throw new Error('Network unavailable') }
  assert.equal((await request(body)).statusCode, 502)
  globalThis.fetch = async () => { throw new DOMException('Request timed out', 'AbortError') }
  assert.equal((await request(body)).statusCode, 504)
  delete process.env.OPENAI_API_KEY
  assert.equal((await request(body)).statusCode, 503)
  assert.equal((await request(body, 'GET')).statusCode, 405)
})
