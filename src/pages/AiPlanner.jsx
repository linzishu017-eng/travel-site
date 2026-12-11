import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { generateItinerary } from '../services/plannerService'
import { matchDestination } from '../utils/destinationMatcher'
import { fetchPlannerDataForCountry, prepareTripContext } from '../services/aiPlannerDataService'
import { saveTrip } from '../services/savedTripsService'
import { useAuth } from '../context/AuthContext'
import TripExportActions from '../components/TripExportActions'
import CostEstimator from '../components/CostEstimator'
import { ESTIMATOR_CURRENCIES } from '../utils/costEstimator'
import TripEvidence from '../components/TripEvidence'
import PlannerPreferences from '../components/PlannerPreferences'

// ─── Constants ────────────────────────────────────────────────────────────────

const INTEREST_IDS = [
  'food', 'culture', 'nature', 'shopping',
  'museums', 'nightlife', 'family', 'adventure', 'photography',
]

const EXAMPLE_PARAMETERS = [
  { destination: 'Japan', days: 5, interests: ['culture'], budget: '2000', currency: 'USD', avoid: 'Seafood' },
  { destination: 'Italy', days: 7, interests: ['culture', 'food', 'nature'] },
  { destination: 'Southeast Asia', days: 10, interests: ['adventure'], travelStyle: 'budget' },
  { destination: 'Thailand', days: 14, interests: ['family'] },
]

const INITIAL_FORM = {
  destination:   '',
  days:          5,
  budget:        '',
  currency:      'USD',
  travelStyle:   'balanced',
  transport:     'mixed',
  interests:     [],
  avoid:         '',
  accommodation: 'mid',
  startingCity:  '',
  startDate:     '',
  freePrompt:    '',
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="planner-message planner-message--ai">
      <div className="planner-message__avatar" aria-hidden="true">✦</div>
      <div className="planner-typing">
        <span /><span /><span />
      </div>
    </div>
  )
}

function UserMessage({ text }) {
  return (
    <div className="planner-message planner-message--user">
      <div className="planner-message__bubble--user">{text}</div>
    </div>
  )
}

// ─── Result display components ────────────────────────────────────────────────

function TripSummary({ data }) {
  const { t } = useTranslation()
  return (
    <div className="planner-trip-badges">
      <span className="planner-trip-badge planner-trip-badge--meta">{data.days} {t('planner.costDays')}</span>
      <span className="planner-trip-badge planner-trip-badge--meta">{t(`planner.style.${data.travelStyleKey ?? data.travelStyle}`, data.travelStyle)}</span>
      <span className="planner-trip-badge planner-trip-badge--budget">{data.budget}</span>
      <span className="planner-trip-badge planner-trip-badge--transport">{t(`planner.transportOpt.${data.transportKey ?? data.transport}`, data.transport)}</span>
      {(data.interests ?? []).map((id) => (
        <span key={id} className="planner-trip-badge planner-trip-badge--interest">
          {t(`planner.interest.${id}`, id)}
        </span>
      ))}
    </div>
  )
}

function DayCard({ day, isOpen, onToggle }) {
  const { t } = useTranslation()
  return (
    <div className={`planner-day-card${isOpen ? ' planner-day-card--open' : ''}`}>
      <button
        type="button"
        className="planner-day-card__header"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="planner-day-card__num">{t('planner.day', { n: day.dayNumber })}</span>
        <span className="planner-day-card__title">{day.title}</span>
        <span className="planner-day-card__chevron" aria-hidden="true">
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {isOpen && (
        <div className="planner-day-card__body">
          <div className="planner-tod">
            <div className="planner-tod__block">
              <div className="planner-tod__label">
                <span aria-hidden="true">🌅</span> {t('planner.morning')}
              </div>
              <p className="planner-tod__text">{day.morning}</p>
            </div>
            <div className="planner-tod__block">
              <div className="planner-tod__label">
                <span aria-hidden="true">☀️</span> {t('planner.afternoon')}
              </div>
              <p className="planner-tod__text">{day.afternoon}</p>
            </div>
            <div className="planner-tod__block">
              <div className="planner-tod__label">
                <span aria-hidden="true">🌙</span> {t('planner.evening')}
              </div>
              <p className="planner-tod__text">{day.evening}</p>
            </div>
          </div>

          <div className="planner-day-footer">
            <div className="planner-day-footer__row">
              <div className="planner-day-footer__cell">
                <span className="planner-day-footer__icon" aria-hidden="true">🚌</span>
                <div>
                  <span className="planner-day-footer__label">{t('planner.transportDay')}</span>
                  <span className="planner-day-footer__val">{day.transport}</span>
                </div>
              </div>
              {day.estimatedCost && (
                <div className="planner-day-footer__cell">
                  <span className="planner-day-footer__icon" aria-hidden="true">💰</span>
                  <div>
                    <span className="planner-day-footer__label">{t('planner.estCost')}</span>
                    <span className="planner-day-footer__val">{day.estimatedCost}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="planner-day-meals">
              <span className="planner-day-footer__label">🍽️ {t('planner.meals')}</span>
              <div className="planner-day-meals__grid">
                <span><strong>{t('planner.mealB')}:</strong> {day.meals?.breakfast ?? '—'}</span>
                <span><strong>{t('planner.mealL')}:</strong> {day.meals?.lunch ?? '—'}</span>
                <span><strong>{t('planner.mealD')}:</strong> {day.meals?.dinner ?? '—'}</span>
              </div>
            </div>

            {day.tips && (
              <div className="planner-day-tip">
                <span aria-hidden="true">💡</span>
                <span>{day.tips}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function BudgetBreakdown({ breakdown, total, isEstimate }) {
  const { t } = useTranslation()
  return (
    <div className="planner-budget">
      <div className="planner-budget__total">
        {isEstimate ? t('planner.estTotal') : t('planner.totalBudget')}
        {' '}<strong>{total}</strong>
        {isEstimate && <span className="planner-budget__est-note"> {t('planner.budgetAdjust')}</span>}
      </div>
      <ul className="planner-budget__list">
        {breakdown.map((item) => (
          <li key={item.category} className="planner-budget__item">
            <div className="planner-budget__row">
              <span className="planner-budget__icon">{item.icon}</span>
              <span className="planner-budget__cat">{item.category}</span>
              <span className="planner-budget__amount">{item.amount}</span>
              <span className="planner-budget__pct">{item.percentage}%</span>
            </div>
            <div className="planner-budget__bar-track">
              <div className="planner-budget__bar-fill" style={{ width: `${item.percentage}%` }} />
            </div>
            <p className="planner-budget__note">{item.note}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function AccomCard({ data }) {
  const { t } = useTranslation()
  const hasRealHotels = data.realHotels?.length > 0
  const styleLabel = t(`planner.style.${data.travelStyleKey ?? data.travelStyle}`, data.travelStyle)

  return (
    <div className="planner-accom-card">
      <div className="planner-accom-card__row">
        <span className="planner-accom-card__type">{data.accommodation}</span>
        <span className="planner-accom-card__price">{data.accommodationPriceRange}{t('planner.nightTypical')}</span>
      </div>
      {hasRealHotels ? (
        <>
          <p className="planner-accom-card__note">
            {t('planner.accomIntro', { dest: data.destination })}
          </p>
          <ul className="planner-accom-hotel-list">
            {data.realHotels.map((h) => (
              <li key={h.id} className="planner-accom-hotel-item">
                <span className="planner-accom-hotel-name">{h.name}</span>
                {h.area       && <span className="planner-accom-hotel-area">{h.area}</span>}
                {h.priceRange && <span className="planner-accom-hotel-price">{h.priceRange}/night</span>}
                {h.rating != null && <span className="planner-accom-hotel-rating">★ {h.rating}</span>}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="planner-accom-card__note">
          {t('planner.accomNote', { style: styleLabel })}
        </p>
      )}
    </div>
  )
}

function AiItinerary({ data, onSave, saveStatus }) {
  const { t } = useTranslation()
  const [openDays, setOpenDays] = useState(() => {
    const s = {}
    if (data.itinerary?.length) s[0] = true
    return s
  })

  function toggleDay(i) { setOpenDays((prev) => ({ ...prev, [i]: !prev[i] })) }
  function expandAll() {
    const all = {}
    data.itinerary.forEach((_, i) => { all[i] = true })
    setOpenDays(all)
  }
  function collapseAll() { setOpenDays({}) }

  return (
    <div className="planner-message planner-message--ai">
      <div className="planner-message__avatar" aria-hidden="true">✦</div>
      <div className="planner-message__bubble planner-message__bubble--ai">

        <div className="planner-response-header">
          <div className="planner-response-header__title">
            <span className="planner-response-header__dest">{data.destination}</span>
            {data.source === 'openai' && (
              <span className="planner-ai-badge" title="Generated by OpenAI">{t('planner.aiBadge')}</span>
            )}
          </div>
          <TripSummary data={data} />
        </div>

        {data.aiError && (
          <p className="planner-ai-fallback-note" role="alert">{t('planner.aiFallback')}</p>
        )}
        {data.dataNote && (
          <p className="planner-data-note">{data.dataNote}</p>
        )}
        {data.restrictionsNote && (
          <p className="planner-restrictions-note">{data.restrictionsNote}</p>
        )}

        <section className="planner-section">
          <h3 className="planner-section__title">{t('planner.overview')}</h3>
          <p className="planner-section__text">{data.summary}</p>
        </section>

        <TripEvidence evidence={data.evidence} route={data.route} />

        <section className="planner-section">
          <div className="planner-section__title-row">
            <h3 className="planner-section__title">
              {t('planner.itinerary')}
              <span className="planner-response-header__badge">{data.days} {t('planner.costDays')}</span>
            </h3>
            <div className="planner-expand-btns">
              <button type="button" className="planner-expand-btn" onClick={expandAll}>{t('planner.expandAll')}</button>
              <button type="button" className="planner-expand-btn" onClick={collapseAll}>{t('planner.collapseAll')}</button>
            </div>
          </div>
          {data.itinerary.map((day, i) => (
            <DayCard key={i} day={day} isOpen={!!openDays[i]} onToggle={() => toggleDay(i)} />
          ))}
        </section>

        <section className="planner-section">
          <h3 className="planner-section__title">{t('planner.budgetBreakdown')}</h3>
          <BudgetBreakdown breakdown={data.budgetBreakdown} total={data.budget} isEstimate={!data.hasBudget} />
        </section>

        <section className="planner-section">
          <h3 className="planner-section__title">{t('planner.recommendedStay')}</h3>
          <AccomCard data={data} />
        </section>

        <section className="planner-section">
          <h3 className="planner-section__title">{t('planner.foodTips')}</h3>
          <ul className="planner-tip-list">
            {data.foodHighlights.map((tip, i) => (
              <li key={i}><span aria-hidden="true">🍜</span> {tip}</li>
            ))}
          </ul>
        </section>

        <section className="planner-section">
          <h3 className="planner-section__title">{t('planner.gettingAround')}</h3>
          <div className="planner-transport">
            <div className="planner-transport__item">
              <strong>✈️ {t('planner.airport')}</strong>
              <p>{data.transportInfo.fromAirport}</p>
            </div>
            <div className="planner-transport__item">
              <strong>🚌 {t('planner.withinCity')}</strong>
              <p>{data.transportInfo.withinCity}</p>
            </div>
            <div className="planner-transport__item">
              <strong>🗺️ {t('planner.dayTrips')}</strong>
              <p>{data.transportInfo.dayTrips}</p>
            </div>
            <div className="planner-transport__item">
              <strong>💳 {t('planner.moneyTip')}</strong>
              <p>{data.transportInfo.moneyTip}</p>
            </div>
          </div>
        </section>

        <section className="planner-section">
          <h3 className="planner-section__title">{t('planner.safetyNotes')}</h3>
          <ul className="planner-tip-list planner-tip-list--safety">
            {data.safetyNotes.map((note, i) => (
              <li key={i}><span aria-hidden="true">⚠️</span> {note}</li>
            ))}
          </ul>
        </section>

        <section className="planner-section planner-section--footer">
          <p className="planner-section__note">
            <strong>📅 {t('planner.bestTime')}</strong> {data.bestTimeNote}
          </p>
          <p className="planner-section__generated">
            Generated: {data.generatedAt}
            {data.source === 'openai' ? ` ${t('planner.generatedByAI')}` : ` ${t('planner.sampleItinerary')}`}
          </p>
          <p className="planner-ai-disclaimer">{t('planner.disclaimer')}</p>
        </section>

        {onSave && (
          <div className="planner-save-action">
            <button
              type="button"
              className={`planner-save-btn${saveStatus === 'saved' ? ' planner-save-btn--saved' : ''}`}
              onClick={onSave}
              disabled={saveStatus === 'saving' || saveStatus === 'saved'}
            >
              {saveStatus === 'saving' && <span className="planner-save-btn__spinner" aria-hidden="true" />}
              {saveStatus === 'saving' ? t('planner.saving') :
               saveStatus === 'saved'  ? t('planner.saved') :
               t('planner.saveTrip')}
            </button>

            {saveStatus === 'unauthenticated' && (
              <p className="planner-save-msg planner-save-msg--warn">
                {t('planner.signInToSavePre')}{' '}
                <Link to="/login" className="planner-save-link">{t('planner.signIn')}</Link>
                {' '}{t('planner.signInToSavePost')}
              </p>
            )}
            {saveStatus === 'saved' && (
              <p className="planner-save-msg planner-save-msg--ok">{t('planner.savedOk')}</p>
            )}
            {saveStatus === 'error' && (
              <p className="planner-save-msg planner-save-msg--error">{t('planner.saveFailed')}</p>
            )}
          </div>
        )}

        <TripExportActions tripData={data} />

      </div>
    </div>
  )
}

// ─── Planner data status ──────────────────────────────────────────────────────

function PlannerDataStatus({ loading, data, displayName }) {
  const { t } = useTranslation()

  if (loading) {
    return (
      <p className="planner-data-status planner-data-status--loading" aria-live="polite">
        {t('planner.loadingData')}
      </p>
    )
  }

  if (!data) return null

  const { attractions, regions, hotels, warnings, error } = data

  if (error) {
    return (
      <p className="planner-data-status planner-data-status--warn" role="alert">
        {t('planner.dataError')}
      </p>
    )
  }

  const hasData = attractions.length > 0 || regions.length > 0 || hotels.length > 0

  if (!hasData) {
    return (
      <p className="planner-data-status planner-data-status--empty" aria-live="polite">
        {t('planner.noData')}
      </p>
    )
  }

  const parts = []
  if (attractions.length) parts.push(`${attractions.length} attraction${attractions.length !== 1 ? 's' : ''}`)
  if (regions.length)     parts.push(`${regions.length} region${regions.length !== 1 ? 's' : ''}`)
  if (hotels.length)      parts.push(`${hotels.length} hotel${hotels.length !== 1 ? 's' : ''}`)

  return (
    <>
      <p className="planner-data-status planner-data-status--loaded" aria-live="polite">
        Loaded {parts.join(', ')} for {displayName}.
      </p>
      {warnings.length > 0 && (
        <p className="planner-data-status planner-data-status--warn">
          {warnings.join(' · ')}
        </p>
      )}
    </>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyChat({ onPrompt }) {
  const { t } = useTranslation()
  const examples = [
    t('planner.example1'),
    t('planner.example2'),
    t('planner.example3'),
    t('planner.example4'),
  ]

  return (
    <div className="planner-empty">
      <div className="planner-empty__icon" aria-hidden="true">✦</div>
      <h2 className="planner-empty__title">{t('planner.emptyTitle')}</h2>
      <p className="planner-empty__sub">{t('planner.emptySub')}</p>
      <div className="planner-empty__examples">
        <p className="planner-empty__examples-label">{t('planner.emptyExamplesLabel')}</p>
        {examples.map((p, index) => (
          <button key={p} type="button" className="planner-example-btn" onClick={() => onPrompt(p, index)}>
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Form field helper ────────────────────────────────────────────────────────

function Field({ label, hint, children }) {
  return (
    <label className="planner-field">
      <span className="planner-field__label">
        {label}
        {hint && <span className="planner-field__hint"> — {hint}</span>}
      </span>
      {children}
    </label>
  )
}

// ─── Main page component ──────────────────────────────────────────────────────

export default function AiPlanner() {
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const { t, i18n } = useTranslation()

  const [form, setForm] = useState(() => {
    const dest = searchParams.get('destination') ?? ''
    if (!dest) return INITIAL_FORM
    const m = matchDestination(dest, [])
    const destination = m.matched
      ? m.displayName
      : dest.replaceAll('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    return { ...INITIAL_FORM, destination }
  })

  const [destMatch, setDestMatch] = useState(() => {
    const dest = searchParams.get('destination') ?? ''
    if (!dest) return null
    return matchDestination(dest, [])
  })

  const [messages, setMessages]               = useState([])
  const [isGenerating, setIsGenerating]       = useState(false)
  const [error, setError]                     = useState('')
  const [saveStatuses, setSaveStatuses]       = useState({})
  const [plannerData, setPlannerData]         = useState(null)
  const [plannerDataLoading, setPlannerDataLoading] = useState(false)

  const chatEndRef = useRef(null)

  useEffect(() => {
    if (messages.length > 0 || isGenerating) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [messages, isGenerating])

  useEffect(() => {
    const slug    = destMatch?.matched ? (destMatch.slug ?? null) : null
    const country = destMatch?.matched ? destMatch.country : null

    if (!slug || !country) {
      setPlannerData(null)
      setPlannerDataLoading(false)
      return
    }

    let cancelled = false
    setPlannerDataLoading(true)
    setPlannerData(null)

    fetchPlannerDataForCountry(country).then((result) => {
      if (!cancelled) setPlannerData(result)
    }).catch(() => {
      if (!cancelled) setPlannerData({ country, error: true })
    }).finally(() => {
      if (!cancelled) setPlannerDataLoading(false)
    })

    return () => { cancelled = true }
  }, [destMatch?.slug, destMatch?.matched]) // eslint-disable-line react-hooks/exhaustive-deps

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function toggleInterest(id) {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(id)
        ? prev.interests.filter((a) => a !== id)
        : [...prev.interests, id],
    }))
  }

  function applyExamplePrompt(prompt, index) {
    const next = { ...INITIAL_FORM, ...EXAMPLE_PARAMETERS[index], freePrompt: prompt }
    setForm(next)
    setDestMatch(matchDestination(next.destination, []))
    setError('')
  }

  async function handleSaveTrip(message, key) {
    const updateStatus = (status) => setSaveStatuses((prev) => ({ ...prev, [key]: status }))
    if (!user) { updateStatus('unauthenticated'); return }
    updateStatus('saving')
    try {
      await saveTrip(user.id, message.inputs, message.match, message.data)
      updateStatus('saved')
    } catch (err) {
      console.error('Save trip failed:', err)
      updateStatus('error')
    }
  }

  function validate(f) {
    if (!f.destination.trim()) return 'planner.validationNoDestination'
    const days = Number(f.days)
    if (!Number.isInteger(days) || days < 1 || days > 30) return 'planner.validationInvalidDays'
    if (f.budget !== '' && f.budget !== null && f.budget !== undefined) {
      const budget = Number(f.budget)
      if (!Number.isFinite(budget) || budget <= 0) return 'planner.validationInvalidBudget'
    }
    return null
  }

  function buildUserText() {
    const parts = []
    if (form.destination) parts.push(form.destination)
    parts.push(`${form.days} days`)
    if (form.budget) parts.push(`${form.currency} ${form.budget}`)
    if (form.travelStyle) parts.push(t(`planner.style.${form.travelStyle}`, form.travelStyle))
    if (form.transport) parts.push(t(`planner.transportOpt.${form.transport}`, form.transport))
    if (form.interests.length) {
      parts.push(form.interests.map((id) => t(`planner.interest.${id}`, id)).join(', '))
    }
    if (form.startingCity) parts.push(form.startingCity)
    if (form.startDate) parts.push(form.startDate)
    if (form.avoid) parts.push(`Avoid: ${form.avoid}`)
    if (form.freePrompt) parts.push(`"${form.freePrompt}"`)
    return parts.join(' · ')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errKey = validate(form)
    if (errKey) { setError(t(errKey)); return }
    setError('')

    setMessages((prev) => [...prev, { type: 'user', text: buildUserText() }])
    setIsGenerating(true)

    try {
      const inputs = { ...form, language: i18n.resolvedLanguage || i18n.language }
      const available = !plannerDataLoading && plannerData?.country?.slug === destMatch?.slug && !plannerData?.error
        ? plannerData : null
      const data = await prepareTripContext(inputs, destMatch?.country ?? null, available)
      const result = await generateItinerary(inputs, data)
      setMessages((prev) => [...prev, { type: 'ai', data: result, inputs, match: destMatch }])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { type: 'error', text: err.message || 'Something went wrong generating your itinerary. Please try again.' },
      ])
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <section className="page planner-page">
      <div className="planner-layout">

        {/* ── Left: Form panel ─────────────────────────────────────────── */}
        <aside className="planner-form-panel">
          <div className="planner-form-card">
            <div className="planner-form-card__head">
              <p className="page-eyebrow">{t('planner.eyebrow')}</p>
              <h1 className="planner-form-card__title">{t('planner.formTitle')}</h1>
            </div>

            <form onSubmit={handleSubmit} className="planner-form" noValidate>

              <PlannerPreferences form={form} userId={user?.id} onApply={(prefs) => setForm((prev) => ({ ...prev, ...prefs }))} />

              <Field label={t('planner.destLabel')}>
                <input
                  type="text"
                  maxLength={150}
                  value={form.destination}
                  onChange={(e) => {
                    const val = e.target.value
                    setField('destination', val)
                    setDestMatch(val.trim() ? matchDestination(val, []) : null)
                  }}
                  placeholder={t('planner.destPlaceholder')}
                  disabled={isGenerating}
                  autoComplete="off"
                />
              </Field>
              {destMatch !== null && (
                <p
                  className={`planner-dest-hint${destMatch.matched ? ' planner-dest-hint--matched' : ' planner-dest-hint--unmatched'}`}
                  role="status"
                  aria-live="polite"
                >
                  {destMatch.matched
                    ? t('planner.destMatched', { name: destMatch.displayName })
                    : t('planner.destNotFound')}
                </p>
              )}

              {destMatch?.matched && (
                <PlannerDataStatus
                  loading={plannerDataLoading}
                  data={plannerData}
                  displayName={destMatch.displayName}
                />
              )}

              <div className="planner-form-row">
                <Field label={t('planner.daysLabel')}>
                  <input
                    type="number" min={1} max={30}
                    value={form.days}
                    onChange={(e) => setField('days', e.target.value)}
                    disabled={isGenerating}
                  />
                </Field>

                <Field label={t('planner.budgetLabel')}>
                  <div className="planner-budget-input">
                    <select
                      value={form.currency}
                      onChange={(e) => setField('currency', e.target.value)}
                      disabled={isGenerating}
                      aria-label={t('country.factCurrency', 'Currency')}
                    >
                      {ESTIMATOR_CURRENCIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number" min={0.01} step="any"
                      value={form.budget}
                      onChange={(e) => setField('budget', e.target.value)}
                      placeholder="Amount"
                      disabled={isGenerating}
                    />
                  </div>
                </Field>
              </div>

              <div className="planner-form-row">
                <Field label={t('planner.styleLabel')}>
                  <select value={form.travelStyle} onChange={(e) => setField('travelStyle', e.target.value)} disabled={isGenerating}>
                    {['relaxed', 'balanced', 'packed', 'luxury', 'budget'].map((s) => (
                      <option key={s} value={s}>{t(`planner.style.${s}`)}</option>
                    ))}
                  </select>
                </Field>

                <Field label={t('planner.transportLabel')}>
                  <select value={form.transport} onChange={(e) => setField('transport', e.target.value)} disabled={isGenerating}>
                    {['public', 'walking', 'driving', 'mixed'].map((s) => (
                      <option key={s} value={s}>{t(`planner.transportOpt.${s}`)}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="planner-form-row">
                <Field label={t('planner.accomLabel')}>
                  <select value={form.accommodation} onChange={(e) => setField('accommodation', e.target.value)} disabled={isGenerating}>
                    {['hostel', 'budget', 'mid', 'luxury', 'apartment'].map((s) => (
                      <option key={s} value={s}>{t(`planner.accom.${s}`)}</option>
                    ))}
                  </select>
                </Field>

                <Field label={t('planner.startCityLabel')} hint={t('planner.startCityHint')}>
                  <input
                    type="text"
                    maxLength={150}
                    value={form.startingCity}
                    onChange={(e) => setField('startingCity', e.target.value)}
                    placeholder="e.g. London, Sydney"
                    disabled={isGenerating}
                  />
                </Field>
              </div>

              <Field label={t('planner.startDateLabel')} hint={t('planner.startCityHint')}>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setField('startDate', e.target.value)}
                  disabled={isGenerating}
                />
              </Field>

              <fieldset className="planner-fieldset" disabled={isGenerating}>
                <legend className="planner-field__label">{t('planner.interestsLabel')}</legend>
                <div className="planner-activity-grid">
                  {INTEREST_IDS.map((id) => (
                    <label
                      key={id}
                      className={`planner-activity-chip${form.interests.includes(id) ? ' planner-activity-chip--on' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={form.interests.includes(id)}
                        onChange={() => toggleInterest(id)}
                        className="sr-only"
                      />
                      {t(`planner.interest.${id}`)}
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field label={t('planner.avoidLabel')} hint={t('planner.avoidHint')}>
                <input
                  type="text"
                  maxLength={500}
                  value={form.avoid}
                  onChange={(e) => setField('avoid', e.target.value)}
                  placeholder="e.g. no water activities, vegetarian, elderly-friendly"
                  disabled={isGenerating}
                />
              </Field>

              <Field label={t('planner.customLabel')} hint={t('planner.customHint')}>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={form.freePrompt}
                  onChange={(e) => setField('freePrompt', e.target.value)}
                  placeholder={'e.g. "We love street food and hate tourist traps. Include one cooking class."'}
                  disabled={isGenerating}
                />
              </Field>

              {error && <p className="planner-form-error" role="alert">{error}</p>}

              <button type="submit" className="planner-submit-btn" disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <span className="planner-submit-btn__spinner" aria-hidden="true" />
                    {t('planner.generatingBtn')}
                  </>
                ) : (
                  t('planner.generateBtn')
                )}
              </button>
            </form>

            {destMatch?.matched && (
              <CostEstimator
                slug={destMatch.slug}
                days={form.days}
                travelStyle={form.travelStyle}
                accommodation={form.accommodation}
                currency={form.currency}
              />
            )}
          </div>
        </aside>

        {/* ── Right: Chat / result panel ───────────────────────────────── */}
        <div className="planner-chat-panel">
          {messages.length === 0 && !isGenerating ? (
            <EmptyChat onPrompt={applyExamplePrompt} />
          ) : (
            <div className="planner-chat">
              {messages.map((msg, i) => {
                if (msg.type === 'user') return <UserMessage key={i} text={msg.text} />
                if (msg.type === 'ai') {
                  const key = `${user?.id ?? 'guest'}:${i}`
                  return (
                    <AiItinerary
                      key={i}
                      data={msg.data}
                      onSave={() => handleSaveTrip(msg, key)}
                      saveStatus={saveStatuses[key]}
                    />
                  )
                }
                return (
                  <div key={i} className="planner-message planner-message--ai planner-message--error">
                    <div className="planner-message__avatar" aria-hidden="true">⚠</div>
                    <div className="planner-message__bubble planner-message__bubble--ai">
                      <p role="alert" className="planner-error-content">{msg.text}</p>
                    </div>
                  </div>
                )
              })}
              {isGenerating && <TypingIndicator />}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

      </div>
    </section>
  )
}
