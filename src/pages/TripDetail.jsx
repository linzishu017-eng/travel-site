import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { fetchSavedTrip } from '../services/savedTripsService'
import TripEvidence from '../components/TripEvidence'
import TripExportActions from '../components/TripExportActions'

// ─── Constants ────────────────────────────────────────────────────────────────

const INTEREST_LABELS = {
  food:        'Food',
  culture:     'Culture',
  nature:      'Nature',
  shopping:    'Shopping',
  museums:     'Museums',
  nightlife:   'Nightlife',
  family:      'Family-friendly',
  adventure:   'Adventure',
  photography: 'Photography',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatSavedAt(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', {
    year:   'numeric',
    month:  'long',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  })
}

// ─── Day card (collapsible) ────────────────────────────────────────────────────

function DayCard({ day }) {
  const [open, setOpen] = useState(false)

  return (
    <div className={`td-day-card${open ? ' td-day-card--open' : ''}`}>
      <button
        type="button"
        className="td-day-card__header"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
      >
        <span className="td-day-card__num">Day {day.dayNumber}</span>
        <span className="td-day-card__title">{day.title}</span>
        <span className="td-day-card__chevron" aria-hidden="true">
          {open ? '▲' : '▼'}
        </span>
      </button>

      {open && (
        <div className="td-day-card__body">

          {/* Morning / Afternoon / Evening */}
          <div className="td-tod">
            <div className="td-tod__block">
              <div className="td-tod__label">
                <span aria-hidden="true">🌅</span> Morning
              </div>
              <p className="td-tod__text">{day.morning}</p>
            </div>
            <div className="td-tod__block">
              <div className="td-tod__label">
                <span aria-hidden="true">☀️</span> Afternoon
              </div>
              <p className="td-tod__text">{day.afternoon}</p>
            </div>
            <div className="td-tod__block">
              <div className="td-tod__label">
                <span aria-hidden="true">🌙</span> Evening
              </div>
              <p className="td-tod__text">{day.evening}</p>
            </div>
          </div>

          {/* Footer: transport + cost, meals, tip */}
          <div className="td-day-footer">
            <div className="td-day-footer__row">
              <div className="td-day-footer__cell">
                <span className="td-day-footer__icon" aria-hidden="true">🚌</span>
                <div>
                  <span className="td-day-footer__label">Transport</span>
                  <span className="td-day-footer__val">{day.transport}</span>
                </div>
              </div>
              {day.estimatedCost && (
                <div className="td-day-footer__cell">
                  <span className="td-day-footer__icon" aria-hidden="true">💰</span>
                  <div>
                    <span className="td-day-footer__label">Est. daily cost</span>
                    <span className="td-day-footer__val">{day.estimatedCost}</span>
                  </div>
                </div>
              )}
            </div>

            {day.meals && (
              <div className="td-day-meals">
                <span className="td-day-footer__label">🍽️ Meals</span>
                <div className="td-day-meals__grid">
                  <span><strong>B:</strong> {day.meals.breakfast ?? '—'}</span>
                  <span><strong>L:</strong> {day.meals.lunch ?? '—'}</span>
                  <span><strong>D:</strong> {day.meals.dinner ?? '—'}</span>
                </div>
              </div>
            )}

            {day.tips && (
              <div className="td-day-tip">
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

// ─── Budget bar ───────────────────────────────────────────────────────────────

function BudgetBar({ item }) {
  return (
    <li className="td-budget-item">
      <div className="td-budget-row">
        <span className="td-budget-icon">{item.icon}</span>
        <span className="td-budget-cat">{item.category}</span>
        <span className="td-budget-amount">{item.amount}</span>
        <span className="td-budget-pct">{item.percentage}%</span>
      </div>
      <div className="td-budget-track">
        <div className="td-budget-fill" style={{ width: `${item.percentage}%` }} />
      </div>
      <p className="td-budget-note">{item.note}</p>
    </li>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TripDetail() {
  const { id } = useParams()
  const { user, loading } = useAuth()
  return <AccountTrip key={JSON.stringify([user?.id, id])} userId={user?.id} id={id} authLoading={loading} />
}

function AccountTrip({ userId, id, authLoading }) {
  const [result, setResult] = useState(null)
  const trip = result?.trip
  const error = result?.error
  const loading = result === null

  useEffect(() => {
    if (!userId) return
    let active = true
    fetchSavedTrip(id)
      .then(data => { if (active) setResult({ trip: data?.user_id === userId ? data : null }) })
      .catch(err => { if (active) setResult({ error: err?.message || 'Failed to load trip.' }) })
    return () => { active = false }
  }, [id, userId])

  // ── Not logged in ─────────────────────────────────────────────────────────
  if (!authLoading && !userId) {
    return (
      <section className="page">
        <div className="page-card">
          <p className="page-eyebrow">My Trips</p>
          <h1>Sign in required</h1>
          <p className="page-description">Please sign in to view your saved trips.</p>
          <Link to="/login" className="mytrips-cta-btn">Log in</Link>
        </div>
      </section>
    )
  }

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading || authLoading) {
    return (
      <section className="page">
        <div className="page-card">
          <p className="mytrips-status" aria-live="polite">Loading trip…</p>
        </div>
      </section>
    )
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <section className="page">
        <div className="page-card">
          <p className="mytrips-status mytrips-status--error" role="alert">{error}</p>
          <Link to="/my-trips" className="td-back-link">← Back to My Trips</Link>
        </div>
      </section>
    )
  }

  // ── Not found ─────────────────────────────────────────────────────────────
  if (!trip) {
    return (
      <section className="page">
        <div className="page-card">
          <p className="page-eyebrow">My Trips</p>
          <h1>Trip not found</h1>
          <p className="page-description">
            This trip doesn&apos;t exist or you don&apos;t have access to it.
          </p>
          <Link to="/my-trips" className="td-back-link">← Back to My Trips</Link>
        </div>
      </section>
    )
  }

  // ── Render ────────────────────────────────────────────────────────────────
  const td              = trip.trip_data ?? {}
  const itinerary       = td.itinerary       ?? []
  const budgetBreakdown = td.budgetBreakdown  ?? []
  const foodHighlights  = td.foodHighlights   ?? []
  const safetyNotes     = td.safetyNotes      ?? []
  const transportInfo   = td.transportInfo    ?? {}
  const interests       = Array.isArray(trip.interests) ? trip.interests : []

  // Normalised shape expected by TripExportActions / exportService
  const exportData = {
    destination:     trip.destination ?? '',
    days:            trip.trip_days   ?? '',
    budget:          trip.budget_amount
                       ? `${trip.budget_currency ?? ''} ${Number(trip.budget_amount).toLocaleString()}`.trim()
                       : (td.budget ?? ''),
    travelStyle:     trip.travel_style ?? td.travelStyle ?? '',
    transport:       td.transport      ?? '',
    interests,
    summary:         td.summary        ?? '',
    itinerary,
    budgetBreakdown,
    foodHighlights,
    safetyNotes,
    transportInfo,
    bestTimeNote:    td.bestTimeNote   ?? '',
    route:           td.route ?? null,
    evidence:        td.evidence ?? null,
    source:          td.source ?? null,
    generatedAt:     td.generatedAt    ?? '',
  }

  return (
    <section className="page">
      <div className="page-card page-card--wide">

        <Link to="/my-trips" className="td-back-link">← Back to My Trips</Link>

        {/* ── Trip header ───────────────────────────────────────── */}
        <div className="td-header">
          <p className="page-eyebrow">My Trips</p>
          <h1 className="td-header__dest">{trip.destination}</h1>
          {trip.trip_title && trip.trip_title !== trip.destination && (
            <p className="td-header__subtitle">{trip.trip_title}</p>
          )}

          <div className="td-header__badges">
            {trip.trip_days && (
              <span className="mytrips-badge mytrips-badge--meta">{trip.trip_days} days</span>
            )}
            {trip.travel_style && (
              <span className="mytrips-badge mytrips-badge--meta">{trip.travel_style}</span>
            )}
            {trip.budget_amount && (
              <span className="mytrips-badge mytrips-badge--budget">
                {trip.budget_currency} {Number(trip.budget_amount).toLocaleString()}
              </span>
            )}
            {td.transport && (
              <span className="mytrips-badge mytrips-badge--meta">{td.transport}</span>
            )}
            {interests.map((intId) => (
              <span key={intId} className="mytrips-badge mytrips-badge--interest">
                {INTEREST_LABELS[intId] ?? intId}
              </span>
            ))}
          </div>

          <p className="td-header__saved">
            Saved on {formatSavedAt(trip.created_at)}
          </p>
        </div>

        {/* ── Summary ──────────────────────────────────────────── */}
        {td.summary && (
          <section className="td-section">
            <h2 className="td-section__title">Trip Overview</h2>
            <p className="td-section__text">{td.summary}</p>
          </section>
        )}

        {/* ── Day-by-day itinerary ─────────────────────────────── */}
        {itinerary.length > 0 && (
          <section className="td-section">
            <div className="td-section__title-row">
              <h2 className="td-section__title">
                Day-by-Day Itinerary
                <span className="td-section__badge">{trip.trip_days} days</span>
              </h2>
            </div>
            {itinerary.map((day, i) => (
              <DayCard key={i} day={day} />
            ))}
          </section>
        )}

        <TripEvidence route={td.route} evidence={td.evidence} />

        {/* ── Budget breakdown ─────────────────────────────────── */}
        {budgetBreakdown.length > 0 && (
          <section className="td-section">
            <h2 className="td-section__title">Budget Breakdown</h2>
            <div className="td-budget">
              <div className="td-budget__total">
                Total: <strong>{td.budget ?? '—'}</strong>
              </div>
              <ul className="td-budget__list">
                {budgetBreakdown.map((item) => (
                  <BudgetBar key={item.category} item={item} />
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ── Food tips ────────────────────────────────────────── */}
        {foodHighlights.length > 0 && (
          <section className="td-section">
            <h2 className="td-section__title">Food & Dining Tips</h2>
            <ul className="td-tip-list">
              {foodHighlights.map((tip, i) => (
                <li key={i}><span aria-hidden="true">🍜</span> {tip}</li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Getting around ───────────────────────────────────── */}
        {(transportInfo.fromAirport || transportInfo.withinCity || transportInfo.dayTrips) && (
          <section className="td-section">
            <h2 className="td-section__title">Getting Around</h2>
            <div className="td-transport">
              {transportInfo.fromAirport && (
                <div className="td-transport__item">
                  <strong>✈️ Airport arrival</strong>
                  <p>{transportInfo.fromAirport}</p>
                </div>
              )}
              {transportInfo.withinCity && (
                <div className="td-transport__item">
                  <strong>🚌 Within the city</strong>
                  <p>{transportInfo.withinCity}</p>
                </div>
              )}
              {transportInfo.dayTrips && (
                <div className="td-transport__item">
                  <strong>🗺️ Day trips</strong>
                  <p>{transportInfo.dayTrips}</p>
                </div>
              )}
              {transportInfo.moneyTip && (
                <div className="td-transport__item">
                  <strong>💳 Money tip</strong>
                  <p>{transportInfo.moneyTip}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── Safety notes ─────────────────────────────────────── */}
        {safetyNotes.length > 0 && (
          <section className="td-section">
            <h2 className="td-section__title">Safety Notes</h2>
            <ul className="td-tip-list td-tip-list--safety">
              {safetyNotes.map((note, i) => (
                <li key={i}><span aria-hidden="true">⚠️</span> {note}</li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Footer ───────────────────────────────────────────── */}
        <section className="td-section td-section--footer">
          {td.bestTimeNote && (
            <p className="td-footer-note">
              <strong>📅 Best time to visit:</strong> {td.bestTimeNote}
            </p>
          )}
          <p className="td-footer-generated">
            Generated: {td.generatedAt ?? '—'}
          </p>
        </section>

        {/* ── Export actions ───────────────────────────────────── */}
        <TripExportActions tripData={exportData} />

        <div className="td-page-bottom">
          <Link to="/my-trips" className="td-back-link">← Back to My Trips</Link>
        </div>

      </div>
    </section>
  )
}
