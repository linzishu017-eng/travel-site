import { useEffect, useState } from 'react'
import { getCachedRates, hasRecentRates, loadExchangeRates } from '../services/exchangeRates'

export function useExchangeRates(currency) {
  const needsRates = Boolean(currency && currency !== 'USD')
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!needsRates) return
    let active = true
    loadExchangeRates().then(
      () => { if (active) setResult({ attempt, status: 'ready' }) },
      () => { if (active) setResult({ attempt, status: 'unavailable' }) },
    )
    return () => { active = false }
  }, [needsRates, attempt])

  const snapshot = getCachedRates()
  const status = !needsRates || hasRecentRates()
    ? 'ready'
    : result?.attempt === attempt ? result.status : 'loading'
  return {
    rate: snapshot.rates[currency] ?? 1,
    date: snapshot.date,
    status,
    retry: () => setAttempt((previous) => previous + 1),
  }
}
