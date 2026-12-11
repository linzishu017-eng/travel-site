import { Annotation, END, START, StateGraph } from '@langchain/langgraph/web'
import { applyTravelRouteRepairs, buildTravelRoute } from './travelRouteTools.js'

const TripState = Annotation.Root({
  params: Annotation(),
  plannerData: Annotation(),
  draft: Annotation(),
  aiError: Annotation(),
  route: Annotation(),
  repairAttempted: Annotation(),
  result: Annotation(),
})

function finalize({ draft: result, route, plannerData }) {
  const itinerary = result.itinerary
  const evidence = plannerData?.evidence ?? null
  const forecast = evidence?.weather?.days ?? []
  const reviewed = result.source === 'mock' && forecast.length
    ? itinerary.map((day, index) => {
        const date = route.days[index]?.date
        const weather = forecast.find((entry) => entry.date === date)
        if (!(weather?.rainPct >= 60)) return day
        return {
          ...day,
          tips: `The forecast for ${evidence.weather.location} gives a ${weather.rainPct}% chance of rain. Keep an indoor alternative for outdoor visits. ${day.tips}`,
        }
      })
    : itinerary
  return { result: { ...result, itinerary: reviewed, route, evidence } }
}

export function createItineraryWorkflow(generateDraft, buildLocalDraft) {
  return new StateGraph(TripState)
    .addNode('generate', async ({ params, plannerData }) => {
      try {
        return { draft: await generateDraft(params, plannerData) }
      } catch (error) {
        return { aiError: error?.userMessage || 'AI itinerary generation failed.' }
      }
    })
    .addNode('localDraft', ({ params, plannerData, aiError }) => ({
      draft: { ...buildLocalDraft(params, plannerData), source: 'mock', aiError },
    }))
    .addNode('checkRoute', ({ draft, params, plannerData }) => ({
      route: buildTravelRoute(draft.itinerary, plannerData?.attractions ?? [], params),
    }))
    .addNode('repairRoute', ({ draft, route }) => ({
      draft: { ...draft, itinerary: applyTravelRouteRepairs(draft.itinerary, route) },
      repairAttempted: true,
    }))
    .addNode('finishItinerary', finalize)
    .addEdge(START, 'generate')
    .addConditionalEdges('generate', ({ draft }) => draft ? 'checkRoute' : 'localDraft', ['checkRoute', 'localDraft'])
    .addEdge('localDraft', 'checkRoute')
    .addConditionalEdges('checkRoute', ({ route, repairAttempted }) =>
      !repairAttempted && route.days.some((day) => day.canApply) ? 'repairRoute' : 'finishItinerary',
      ['repairRoute', 'finishItinerary'],
    )
    .addEdge('repairRoute', 'checkRoute')
    .addEdge('finishItinerary', END)
    .compile()
}
