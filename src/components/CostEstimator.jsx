import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { estimateTripCost, formatCost } from '../utils/costEstimator'

const CATEGORY_ICONS = {
  accommodation: '🏨',
  food:          '🍜',
  transport:     '🚌',
  activities:    '🎭',
  buffer:        '🎯',
}

function capitalise(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export default function CostEstimator({ slug, days, travelStyle, accommodation, currency }) {
  const { t } = useTranslation()

  const estimate = useMemo(
    () => (slug ? estimateTripCost(slug, days, travelStyle, accommodation, currency) : null),
    [slug, days, travelStyle, accommodation, currency],
  )

  if (!estimate) return null

  const fmt = (n) => formatCost(n, currency)

  return (
    <div className="cost-estimator">
      <div className="cost-estimator__header">
        <span className="cost-estimator__header-icon" aria-hidden="true">💰</span>
        <div className="cost-estimator__header-text">
          <h3 className="cost-estimator__title">{t('planner.costEstTitle')}</h3>
          <p className="cost-estimator__meta">
            {estimate.numDays}&nbsp;{t('planner.costDays')}&nbsp;·&nbsp;
            {t(`planner.costTier${capitalise(estimate.tier)}`)}
          </p>
        </div>
      </div>

      <ul className="cost-estimator__list">
        {estimate.breakdown.map(({ key, amount, percentage }) => (
          <li key={key} className="cost-estimator__item">
            <div className="cost-estimator__row">
              <span className="cost-estimator__item-icon" aria-hidden="true">
                {CATEGORY_ICONS[key]}
              </span>
              <span className="cost-estimator__item-label">
                {t(`planner.cost${capitalise(key)}`)}
              </span>
              <span className="cost-estimator__item-amount">{fmt(amount)}</span>
              <span className="cost-estimator__item-pct">{percentage}%</span>
            </div>
            <div className="cost-estimator__bar-track">
              <div
                className="cost-estimator__bar-fill"
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>

      <div className="cost-estimator__totals">
        <div className="cost-estimator__total-line">
          <span className="cost-estimator__total-label">{t('planner.costTotal')}</span>
          <strong className="cost-estimator__total-amount">{fmt(estimate.total)}</strong>
        </div>
        <div className="cost-estimator__avg-line">
          <span className="cost-estimator__avg-label">{t('planner.costDailyAvg')}</span>
          <span className="cost-estimator__avg-amount">
            {fmt(estimate.dailyAverage)}&nbsp;/&nbsp;{t('planner.costDay')}
          </span>
        </div>
      </div>

      <p className="cost-estimator__disclaimer">{t('planner.costDisclaimer')}</p>
    </div>
  )
}
