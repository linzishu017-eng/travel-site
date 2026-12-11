import { useTranslation } from 'react-i18next'

export default function ExchangeRateNote({ currency, quote }) {
  const { t, i18n } = useTranslation()
  if (currency === 'USD' || !currency) return null

  const locale = i18n.resolvedLanguage || i18n.language
  const rate = new Intl.NumberFormat(locale, { maximumFractionDigits: 5 }).format(quote.rate)
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' })
    .format(new Date(`${quote.date}T00:00:00Z`))
  return (
    <div className="cost-estimator__disclaimer" aria-live="polite">
      <bdi>1 USD = {rate} {currency}</bdi>
      {' · '}<a href={`https://api.frankfurter.dev/v1/${quote.date}?base=USD`}>Frankfurter</a>
      {' · '}<time dateTime={quote.date}>{date}</time>
      {quote.status === 'loading' && <> · {t('common.costFxLoading', 'Updating rates…')}</>}
      {quote.status === 'unavailable' && (
        <> · {t('common.costFxUnavailable', 'Latest rates unavailable. Using the dated rate above.')}
          {' '}<button type="button" onClick={quote.retry}>{t('common.costFxRetry', 'Retry')}</button>
        </>
      )}
    </div>
  )
}
