import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { getDailyRanges } from '../utils/costEstimator'

export default function CountryCostCard({ slug }) {
  const { t } = useTranslation()
  const ranges = useMemo(() => getDailyRanges(slug), [slug])

  const tiers = [
    { key: 'budget',   labelKey: 'planner.costTierBudget',   range: ranges.budget,   mod: '' },
    { key: 'midRange', labelKey: 'planner.costTierMidRange', range: ranges.midRange, mod: 'mid' },
    { key: 'luxury',   labelKey: 'planner.costTierLuxury',   range: ranges.luxury,   mod: 'lux' },
  ]

  return (
    <div className="country-cost-card">
      <h3 className="country-cost-card__heading">{t('country.avgDailyCost')}</h3>
      <div className="country-cost-card__tiers">
        {tiers.map(({ key, labelKey, range, mod }) => (
          <div
            key={key}
            className={`country-cost-card__tier${mod ? ` country-cost-card__tier--${mod}` : ''}`}
          >
            <span className="country-cost-card__tier-label">{t(labelKey)}</span>
            <span className="country-cost-card__tier-range">${range}</span>
            <span className="country-cost-card__tier-unit">/ {t('planner.costDay')}</span>
          </div>
        ))}
      </div>
      <p className="country-cost-card__note">USD · {t('planner.costDisclaimer').split('.')[0]}.</p>
    </div>
  )
}
