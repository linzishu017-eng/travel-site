// Planning estimates use units of the selected currency per USD.
// Offline snapshot from https://api.frankfurter.dev/v1/2026-12-10?base=USD
export const SNAPSHOT_DATE = '2026-12-10'
export const EXCHANGE_RATES = Object.freeze({
  USD: 1, EUR: 0.92123, GBP: 0.76848, AUD: 1.5187, CAD: 1.4307,
  JPY: 161.2, SGD: 1.293, CHF: 0.85896, MYR: 4.147, CNY: 6.6722,
})
export const ESTIMATOR_CURRENCIES = Object.keys(EXCHANGE_RATES)

const cacheDuration = 6 * 60 * 60 * 1000
let latest = { date: SNAPSHOT_DATE, rates: EXCHANGE_RATES }
let lastChecked = 0
let pending = null

export function getCachedRates() {
  return latest
}

export function hasRecentRates() {
  return lastChecked > 0 && Date.now() - lastChecked < cacheDuration
}

async function fetchRates() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch('https://api.frankfurter.dev/v1/latest?base=USD', {
      signal: controller.signal,
    })
    if (!response.ok) throw new Error('Exchange rate service unavailable')
    const data = await response.json()
    if (data.base !== 'USD' || data.amount !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      throw new Error('Unexpected exchange rate snapshot')
    }
    const timestamp = Date.parse(data.date + 'T00:00:00Z')
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== data.date) {
      throw new Error('Invalid exchange rate date')
    }
    const rates = { USD: 1 }
    for (const currency of ESTIMATOR_CURRENCIES) {
      if (currency === 'USD') continue
      const rate = data.rates?.[currency]
      if (!Number.isFinite(rate) || rate <= 0) throw new Error('Incomplete exchange rate snapshot')
      rates[currency] = rate
    }
    latest = { date: data.date, rates }
    lastChecked = Date.now()
    return latest
  } finally {
    clearTimeout(timer)
  }
}

export function loadExchangeRates() {
  if (hasRecentRates()) return Promise.resolve(latest)
  if (!pending) {
    pending = fetchRates().finally(() => { pending = null })
  }
  return pending
}
