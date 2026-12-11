const DAY = 86400000

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function dateAfter(value, days) {
  if (!validDate(value)) return undefined
  return new Date(Date.parse(value) + days * DAY).toISOString().slice(0, 10)
}

export function validSearch(input) {
  if (!input || !Number.isInteger(input.adults) || input.adults < 1 || input.adults > 4 ||
      !validDate(input.start) || input.start < new Date().toISOString().slice(0, 10)) return false
  if (input.kind === 'flights') {
    return typeof input.origin === 'string' && /^[A-Z]{3}$/.test(input.origin) &&
      typeof input.destination === 'string' && /^[A-Z]{3}$/.test(input.destination) &&
      input.origin !== input.destination
  }
  return input.kind === 'stays' && validDate(input.end) && input.end > input.start &&
    Date.parse(input.end) - Date.parse(input.start) <= 28 * DAY &&
    Number.isFinite(input.latitude) && Math.abs(input.latitude) <= 90 &&
    Number.isFinite(input.longitude) && Math.abs(input.longitude) <= 180
}

export function externalSearch(input) {
  if (!validSearch(input)) return null
  if (input.kind === 'flights') {
    const route = input.origin + '-' + input.destination
    return { provider: 'KAYAK', url: 'https://www.kayak.com/flights/' + route + '/' + input.start + '/' + input.adults + 'adults' }
  }
  const url = new URL('https://www.booking.com/searchresults.html')
  const label = typeof input.placeName === 'string' && input.placeName.trim()
    ? input.placeName.trim().slice(0, 250) : input.latitude + ', ' + input.longitude
  url.search = new URLSearchParams({
    ss: label, latitude: input.latitude, longitude: input.longitude,
    checkin: input.start, checkout: input.end, group_adults: input.adults, group_children: 0, no_rooms: 1,
  }).toString()
  return { provider: 'Booking.com', url: url.href }
}
