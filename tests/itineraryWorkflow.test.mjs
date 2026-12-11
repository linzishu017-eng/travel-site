import assert from 'node:assert/strict'
import test from 'node:test'
import { createItineraryWorkflow } from '../src/services/itineraryWorkflow.js'

const attractions = [
  { name: 'Harbor', latitude: 0, longitude: 0 },
  { name: 'Gallery', latitude: 0, longitude: 2 },
  { name: 'Gardens', latitude: 0, longitude: 1 },
]
const day = {
  dayNumber: 1,
  title: 'A walking tour',
  morning: 'Visit Harbor.',
  afternoon: 'Explore Gallery.',
  evening: 'Walk through Gardens.',
  stops: attractions.map((place) => place.name),
  tips: 'Bring water.',
}

test('a route repair is checked once and the final stops reflect the change', async () => {
  const graph = createItineraryWorkflow(
    async () => ({ source: 'openai', itinerary: [day] }),
    () => assert.fail('A successful model draft should bypass the fallback'),
  )
  const updates = await graph.stream({ params: {}, plannerData: { attractions } }, { streamMode: 'updates' })
  const stages = []
  let result
  for await (const update of updates) {
    stages.push(...Object.keys(update))
    if (update.finishItinerary) result = update.finishItinerary.result
  }
  assert.deepEqual(stages, ['generate', 'checkRoute', 'repairRoute', 'checkRoute', 'finishItinerary'])
  assert.deepEqual(result.itinerary[0].stops, ['Harbor', 'Gardens', 'Gallery'])
  assert.deepEqual(result.route.days[0].stops.map((stop) => stop.name), result.itinerary[0].stops)
})

test('a failed model call uses the local draft, preserves fixed stops and includes dated evidence', async () => {
  let localCalls = 0
  const graph = createItineraryWorkflow(
    async () => { throw Object.assign(new Error('timeout'), { userMessage: 'Service timed out.' }) },
    () => { localCalls++; return { itinerary: [day] } },
  )
  const params = { startDate: '2027-01-04', avoid: 'Keep the reservation at Gallery' }
  const weather = { location: 'Harbor', days: [{ date: params.startDate, rainPct: 85 }] }
  const { result } = await graph.invoke({ params, plannerData: { attractions, evidence: { weather } } })
  assert.equal(localCalls, 1)
  assert.equal(result.source, 'mock')
  assert.equal(result.aiError, 'Service timed out.')
  assert.deepEqual(result.itinerary[0].stops, day.stops)
  assert.match(result.itinerary[0].tips, /85%/)
})

test('parallel trips on the same compiled graph retain their own evidence and date', async () => {
  const graph = createItineraryWorkflow(async (params) => ({
    destination: params.destination, itinerary: [day], source: 'openai',
  }), () => assert.fail())
  const plan = (destination, startDate) => graph.invoke({
    params: { destination, startDate }, plannerData: { attractions: [] },
  })
  const [one, two] = await Promise.all([plan('Tokyo', '2027-01-04'), plan('Lima', '2027-09-17')])
  assert.equal(one.result.destination, 'Tokyo')
  assert.equal(two.result.destination, 'Lima')
  assert.equal(one.result.route.days[0].date, '2027-01-04')
  assert.equal(two.result.route.days[0].date, '2027-09-17')
})
