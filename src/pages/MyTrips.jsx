import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { fetchSavedTrips, deleteSavedTrip } from '../services/savedTripsService'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', {
    year:  'numeric',
    month: 'short',
    day:   'numeric',
  })
}

// ─── Trip card ────────────────────────────────────────────────────────────────

function TripCard({ trip, onDelete }) {
  const { t } = useTranslation()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting]           = useState(false)
  const [deleteError, setDeleteError]     = useState('')

  const interests = Array.isArray(trip.interests) ? trip.interests : []

  async function handleDelete() {
    setDeleting(true)
    setDeleteError('')
    try {
      await onDelete(trip.id)
      // parent removes card from list — no state update needed here
    } catch {
      setDeleting(false)
      setConfirmDelete(false)
      setDeleteError(t('mytrips.deleteError'))
    }
  }

  return (
    <article className="mytrips-card">
      {/* ── Header ───────────────────────────────── */}
      <div className="mytrips-card__header">
        <h2 className="mytrips-card__title">
          {trip.trip_title || trip.destination}
        </h2>
        <span className="mytrips-card__date">{formatDate(trip.created_at)}</span>
      </div>

      {/* ── Badges ───────────────────────────────── */}
      <div className="mytrips-card__meta">
        {trip.trip_days && (
          <span className="mytrips-badge mytrips-badge--meta">
            {t('mytrips.days', { count: trip.trip_days })}
          </span>
        )}
        {trip.travel_style && (
          <span className="mytrips-badge mytrips-badge--meta">{trip.travel_style}</span>
        )}
        {trip.budget_amount && (
          <span className="mytrips-badge mytrips-badge--budget">
            {trip.budget_currency} {Number(trip.budget_amount).toLocaleString()}
          </span>
        )}
        {interests.map((id) => (
          <span key={id} className="mytrips-badge mytrips-badge--interest">
            {t(`planner.interest.${id}`, id)}
          </span>
        ))}
      </div>

      {/* ── Actions ──────────────────────────────── */}
      <div className="mytrips-card__actions">
        <Link to={`/my-trips/${trip.id}`} className="mytrips-btn mytrips-btn--view">
          {t('mytrips.viewTrip')}
        </Link>

        {!confirmDelete ? (
          <button
            type="button"
            className="mytrips-btn mytrips-btn--delete"
            onClick={() => setConfirmDelete(true)}
          >
            {t('mytrips.delete')}
          </button>
        ) : (
          <div className="mytrips-confirm">
            <span className="mytrips-confirm__text">{t('mytrips.deleteConfirm')}</span>
            <button
              type="button"
              className="mytrips-btn mytrips-btn--confirm"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? t('mytrips.deleting') : t('mytrips.yesDelete')}
            </button>
            <button
              type="button"
              className="mytrips-btn mytrips-btn--cancel"
              onClick={() => { setConfirmDelete(false); setDeleteError('') }}
              disabled={deleting}
            >
              {t('mytrips.cancel')}
            </button>
          </div>
        )}
      </div>

      {deleteError && (
        <p className="mytrips-card__error" role="alert">{deleteError}</p>
      )}
    </article>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MyTrips() {
  const { user, loading } = useAuth()
  return <AccountTrips key={user?.id ?? 'guest'} userId={user?.id} authLoading={loading} />
}

function AccountTrips({ userId, authLoading }) {
  const { t } = useTranslation()
  const [result, setResult] = useState(null)
  const trips = result?.trips ?? []
  const loading = result === null
  const error = result?.failed ? t('mytrips.failedLoad') : ''

  useEffect(() => {
    if (!userId) return
    let active = true
    fetchSavedTrips(userId)
      .then(data => { if (active) setResult({ trips: data }) })
      .catch(() => { if (active) setResult({ failed: true }) })
    return () => { active = false }
  }, [userId])

  async function handleDelete(tripId) {
    await deleteSavedTrip(tripId)
    setResult(previous => ({ trips: previous.trips.filter(trip => trip.id !== tripId) }))
  }

  // ── Not logged in ─────────────────────────────────────────────────────────
  if (!authLoading && !userId) {
    return (
      <section className="page">
        <div className="page-card">
          <p className="page-eyebrow">{t('mytrips.eyebrow')}</p>
          <h1>{t('mytrips.title')}</h1>
          <p className="page-description">
            {t('mytrips.signInPrompt')}
          </p>
          <Link to="/login" className="mytrips-cta-btn">{t('mytrips.logIn')}</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-card page-card--wide">
        <p className="page-eyebrow">{t('mytrips.eyebrow')}</p>
        <h1>{t('mytrips.title')}</h1>

        {!loading && !error && (
          <p className="page-description">
            {trips.length === 0
              ? t('mytrips.noTrips')
              : t('mytrips.savedCount', { count: trips.length })}
          </p>
        )}

        {/* Loading */}
        {(loading || authLoading) && (
          <p className="mytrips-status" aria-live="polite">{t('mytrips.loading')}</p>
        )}

        {/* Error */}
        {!loading && error && (
          <p className="mytrips-status mytrips-status--error" role="alert">{error}</p>
        )}

        {/* Empty state */}
        {!loading && !error && trips.length === 0 && (
          <div className="mytrips-empty">
            <div className="mytrips-empty__icon" aria-hidden="true">🗺️</div>
            <p className="mytrips-empty__title">{t('mytrips.noTrips')}</p>
            <p className="mytrips-empty__sub">
              {t('mytrips.emptyHint')}
            </p>
            <Link to="/ai-planner" className="mytrips-cta-btn">
              {t('mytrips.goToPlanner')}
            </Link>
          </div>
        )}

        {/* Trip grid */}
        {!loading && !error && trips.length > 0 && (
          <div className="mytrips-grid">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
