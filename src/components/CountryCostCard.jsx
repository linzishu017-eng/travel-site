import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useExchangeRates } from '../hooks/useExchangeRates'
import ExchangeRateNote from './ExchangeRateNote'
import { ESTIMATOR_CURRENCIES, getDailyRanges } from '../utils/costEstimator'

export default function CountryCostCard({ slug }) {
  const { t, i18n } = useTranslation()
  const [currency, setCurrency] = useState('USD')
  const quote = useExchangeRates(currency)
  const ranges = getDailyRanges(slug, currency, quote.rate, i18n.resolvedLanguage)

  const tiers = [
    { key: 'budget',   labelKey: 'planner.costTierBudget',   range: ranges.budget,   mod: '' },
    { key: 'midRange', labelKey: 'planner.costTierMidRange', range: ranges.midRange, mod: 'mid' },
    { key: 'luxury',   labelKey: 'planner.costTierLuxury',   range: ranges.luxury,   mod: 'lux' },
  ]

  return (
    <div className="country-cost-card">
      <h3 className="country-cost-card__heading">{t('country.avgDailyCost')}</h3>
      <label>
        {t('country.factCurrency')}{' '}
        <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
          {ESTIMATOR_CURRENCIES.map((code) => <option key={code}>{code}</option>)}
        </select>
      </label>
      <div className="country-cost-card__tiers">
        {tiers.map(({ key, labelKey, range, mod }) => (
          <div
            key={key}
            className={`country-cost-card__tier${mod ? ` country-cost-card__tier--${mod}` : ''}`}
          >
            <span className="country-cost-card__tier-label">{t(labelKey)}</span>
            <span className="country-cost-card__tier-range"><bdi>{range}</bdi></span>
            <span className="country-cost-card__tier-unit">/ {t('planner.costDay')}</span>
          </div>
        ))}
      </div>
      <ExchangeRateNote currency={currency} quote={quote} />
      <p className="country-cost-card__note">{t('planner.costDisclaimer')}</p>
    </div>
  )
}
