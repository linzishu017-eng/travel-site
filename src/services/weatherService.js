// weatherService.js — fetches current weather for a named city via Open-Meteo.
// No API key required. Two requests: geocoding → weather.

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const WEATHER_URL   = 'https://api.open-meteo.com/v1/forecast'

async function geocodeCity(cityName) {
  const params = new URLSearchParams({
    name:     cityName,
    count:    '1',
    language: 'en',
    format:   'json',
  })
  const res = await fetch(`${GEOCODING_URL}?${params}`)
  if (!res.ok) throw new Error('Geocoding request failed')
  const data = await res.json()
  const result = data.results?.[0]
  if (!result) throw new Error(`City not found: ${cityName}`)
  return { latitude: result.latitude, longitude: result.longitude }
}

/**
 * Fetch current weather for a capital city name.
 * Returns an object: { temperature, precipitation, weathercode, windspeed }
 * or throws on network / parse errors.
 */
export async function fetchCapitalWeather(capitalCity) {
  if (!capitalCity) return null

  const { latitude, longitude } = await geocodeCity(capitalCity)

  const params = new URLSearchParams({
    latitude:         latitude.toString(),
    longitude:        longitude.toString(),
    current:          'temperature_2m,precipitation_probability,weathercode,windspeed_10m',
    temperature_unit: 'celsius',
    windspeed_unit:   'kmh',
    timezone:         'auto',
  })

  const res = await fetch(`${WEATHER_URL}?${params}`)
  if (!res.ok) throw new Error('Weather request failed')
  const data = await res.json()

  const current = data.current
  if (!current) throw new Error('No current weather in response')

  return {
    temperature:   Math.round(current.temperature_2m ?? 0),
    precipitation: current.precipitation_probability ?? 0,
    weathercode:   current.weathercode ?? 0,
    windspeed:     Math.round(current.windspeed_10m ?? 0),
  }
}
