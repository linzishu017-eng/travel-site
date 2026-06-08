// costEstimator.js
// Pure calculation logic for the trip cost estimator.
// All base costs are in USD; currencies are converted via static rates.
// No live APIs — estimates are intentionally approximate.

import { BUDGET_LEVELS } from '../data/countryCostProfiles'

// ─── Currency tables ────────────────────────────────────────────────────────

/** Currencies supported in the estimator UI. */
export const ESTIMATOR_CURRENCIES = ['USD', 'EUR', 'GBP', 'MYR', 'CNY', 'JPY']

/** Static exchange rates relative to 1 USD. */
export const EXCHANGE_RATES = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  MYR: 4.72,
  CNY: 7.23,
  JPY: 149,
  AUD: 1.53,
  CAD: 1.36,
  SGD: 1.34,
  CHF: 0.90,
}

/** Currency symbols / prefixes. */
export const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  MYR: 'RM\u00A0',
  CNY: '¥',
  JPY: '¥',
  AUD: 'A$',
  CAD: 'C$',
  SGD: 'S$',
  CHF: 'Fr.\u00A0',
}

// ─── Base daily costs (USD) by budget level and traveler tier ────────────────
// Accommodation + food + transport + activities per person per day.

const TIER_DAILY = {
  low: {
    budget:   { accommodation: 10, food:  8, transport:  5, activities:  5 },
    midRange: { accommodation: 30, food: 15, transport: 10, activities: 12 },
    luxury:   { accommodation: 80, food: 30, transport: 20, activities: 35 },
  },
  medium: {
    budget:   { accommodation: 20, food: 12, transport:  7, activities:  8 },
    midRange: { accommodation: 55, food: 22, transport: 15, activities: 18 },
    luxury:   { accommodation: 120, food: 45, transport: 30, activities: 50 },
  },
  high: {
    budget:   { accommodation: 45, food: 20, transport: 12, activities: 12 },
    midRange: { accommodation: 100, food: 40, transport: 26, activities: 36 },
    luxury:   { accommodation: 200, food: 65, transport: 45, activities: 75 },
  },
  'very-high': {
    budget:   { accommodation: 70, food: 28, transport: 18, activities: 18 },
    midRange: { accommodation: 160, food: 50, transport: 35, activities: 45 },
    luxury:   { accommodation: 320, food: 95, transport: 65, activities: 110 },
  },
}

// ─── Daily range strings for the Country page card (USD, no calculation) ────

const DAILY_RANGES = {
  low:       { budget: '25–45',    midRange: '60–100',   luxury: '150+'  },
  medium:    { budget: '40–65',    midRange: '90–140',   luxury: '220+'  },
  high:      { budget: '70–120',   midRange: '150–250',  luxury: '350+'  },
  'very-high': { budget: '120–180', midRange: '250–400', luxury: '500+'  },
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Choose traveler tier from form inputs. Accommodation type takes precedence for extremes. */
function resolveTier(travelStyle, accommodation) {
  if (accommodation === 'hostel' || accommodation === 'budget') return 'budget'
  if (accommodation === 'luxury') return 'luxury'
  if (travelStyle === 'budget') return 'budget'
  if (travelStyle === 'luxury') return 'luxury'
  return 'midRange'
}

/** Activity multiplier based on travel style intensity. */
function activityMultiplier(travelStyle) {
  if (travelStyle === 'packed')  return 1.20
  if (travelStyle === 'relaxed') return 0.85
  return 1
}

/** Format a number with the appropriate currency symbol. */
export function formatCost(amount, currency) {
  const symbol = CURRENCY_SYMBOLS[currency] ?? '$'
  return `${symbol}${Math.round(amount).toLocaleString()}`
}

// ─── Main estimator ─────────────────────────────────────────────────────────

/**
 * Compute a full cost breakdown for a trip.
 *
 * @param {string} slug          Country slug (e.g. "japan")
 * @param {number|string} days   Trip length in days
 * @param {string} travelStyle   Form value: 'budget' | 'relaxed' | 'balanced' | 'packed' | 'luxury'
 * @param {string} accommodation Form value: 'hostel' | 'budget' | 'mid' | 'apartment' | 'luxury'
 * @param {string} currency      ISO currency code
 * @returns {{ breakdown, total, dailyAverage, tier, numDays }}
 */
export function estimateTripCost(slug, days, travelStyle, accommodation, currency) {
  const numDays  = Math.max(1, parseInt(days, 10) || 5)
  const level    = BUDGET_LEVELS[slug] ?? 'medium'
  const tier     = resolveTier(travelStyle, accommodation)
  const actMult  = activityMultiplier(travelStyle)
  const fxRate   = EXCHANGE_RATES[currency] ?? 1
  const daily    = TIER_DAILY[level][tier]

  // Compute daily totals with any activity adjustment
  const dailyAdj = {
    accommodation: daily.accommodation,
    food:          daily.food,
    transport:     daily.transport,
    activities:    Math.round(daily.activities * actMult),
  }

  // Scale to trip length and convert currency
  const amounts = {
    accommodation: Math.round(dailyAdj.accommodation * numDays * fxRate),
    food:          Math.round(dailyAdj.food          * numDays * fxRate),
    transport:     Math.round(dailyAdj.transport     * numDays * fxRate),
    activities:    Math.round(dailyAdj.activities    * numDays * fxRate),
  }

  const subtotal = amounts.accommodation + amounts.food + amounts.transport + amounts.activities
  const buffer   = Math.round(subtotal * 0.08)
  const total    = subtotal + buffer

  // Build percentage breakdown (buffer last)
  const breakdown = [
    { key: 'accommodation', amount: amounts.accommodation },
    { key: 'food',          amount: amounts.food          },
    { key: 'transport',     amount: amounts.transport     },
    { key: 'activities',    amount: amounts.activities    },
    { key: 'buffer',        amount: buffer                },
  ].map((item) => ({
    ...item,
    percentage: total > 0 ? Math.round((item.amount / total) * 100) : 0,
  }))

  return {
    breakdown,
    total,
    dailyAverage: Math.round(total / numDays),
    tier,
    numDays,
  }
}

// ─── Country page ranges ─────────────────────────────────────────────────────

/**
 * Return human-readable daily cost range strings for a country.
 * Always displayed in USD for the Country page card.
 *
 * @returns {{ budget: string, midRange: string, luxury: string }}
 */
export function getDailyRanges(slug) {
  const level  = BUDGET_LEVELS[slug] ?? 'medium'
  return DAILY_RANGES[level]
}
