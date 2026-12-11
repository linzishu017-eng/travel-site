import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { hasSupabase, supabase } from '../config/supabase'
import { useAuth } from '../context/AuthContext'
import '../i18n/destinationFeedback'
import './DestinationFeedback.css'

const PAGE_SIZE = 8

function ReviewFeed({ countrySlug, page, onPageChange }) {
  const { t, i18n } = useTranslation('destinationFeedback')
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const start = page * PAGE_SIZE
    async function load() {
      try {
        const { data, error } = await supabase.from('public_destination_reviews')
          .select('id,rating,body,created_at')
          .eq('country_slug', countrySlug)
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
          .range(start, start + PAGE_SIZE)
        if (error) throw error
        if (active) setResult({ rows: data.slice(0, PAGE_SIZE), more: data.length > PAGE_SIZE })
      } catch {
        if (active) setResult({ error: true })
      }
    }
    load()
    return () => { active = false }
  }, [countrySlug, page, attempt])

  if (!result) return <p role="status">{t('loading')}</p>
  if (result.error) return (
    <div>
      <p role="alert">{t('readError')}</p>
      <button type="button" onClick={() => { setResult(null); setAttempt(value => value + 1) }}>{t('retry')}</button>
    </div>
  )
  const formatDate = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' })
  return (
    <>
      {result.rows.length ? (
        <ul className="destination-feedback__reviews">
          {result.rows.map(review => (
            <li key={review.id}>
              <strong>{t('score', { rating: review.rating })}</strong>{' · '}
              <time dateTime={review.created_at}>{formatDate.format(new Date(review.created_at))}</time>
              {review.body && <p>{review.body}</p>}
            </li>
          ))}
        </ul>
      ) : <p>{page === 0 ? t('empty') : t('end')}</p>}
      {(page > 0 || result.more) && (
        <div className="destination-feedback__actions">
          {page > 0 && <button type="button" onClick={() => onPageChange(page - 1)}>{t('previous')}</button>}
          {result.more && <button type="button" onClick={() => onPageChange(page + 1)}>{t('next')}</button>}
        </div>
      )}
    </>
  )
}

function EntryEditor({ countrySlug, userId, isReview, onChange }) {
  const { t } = useTranslation('destinationFeedback')
  const table = isReview ? 'destination_reviews' : 'destination_notes'
  const columns = isReview ? 'rating,body' : 'body'
  const [entry, setEntry] = useState(null)
  const [rating, setRating] = useState('')
  const [body, setBody] = useState('')
  const [phase, setPhase] = useState('loading')
  const [status, setStatus] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const { data, error } = await supabase.from(table)
          .select(columns).eq('user_id', userId).eq('country_slug', countrySlug).maybeSingle()
        if (error) throw error
        if (active) {
          setEntry(data)
          setRating(data?.rating ?? '')
          setBody(data?.body ?? '')
          setPhase('ready')
        }
      } catch {
        if (active) setPhase('readError')
      }
    }
    load()
    return () => { active = false }
  }, [attempt, columns, countrySlug, table, userId])

  async function save(remove) {
    if (phase !== 'ready') return
    if (remove && !window.confirm(t(isReview ? 'confirmReview' : 'confirmNote'))) return
    setPhase('writing')
    setStatus('')
    try {
      const values = { country_slug: countrySlug, user_id: userId, body: body.trim() }
      if (isReview) values.rating = Number(rating)
      const query = remove
        ? supabase.from(table).delete().eq('user_id', userId).eq('country_slug', countrySlug)
        : supabase.from(table).upsert(values, { onConflict: 'user_id,country_slug' })
      const { error } = await query.select('country_slug').single()
      if (error) throw error
      setEntry(remove ? null : values)
      setBody(remove ? '' : values.body)
      if (remove) setRating('')
      setStatus(remove ? 'removed' : 'saved')
      onChange?.()
    } catch {
      setStatus('writeError')
    } finally {
      setPhase('ready')
    }
  }

  if (phase === 'loading') return <p role="status">{t('loading')}</p>
  if (phase === 'readError') return (
    <div>
      <p role="alert">{t('readError')}</p>
      <button type="button" onClick={() => { setPhase('loading'); setAttempt(value => value + 1) }}>{t('retry')}</button>
    </div>
  )
  return (
    <form onSubmit={event => { event.preventDefault(); save(false) }}>
      <fieldset disabled={phase === 'writing'}>
        <legend>{t(isReview ? 'yourReview' : 'privateNote')}</legend>
        {isReview && (
          <label>
            {t('rating')}
            <select required value={rating} onChange={event => { setRating(event.target.value); setStatus('') }}>
              <option value="">{t('choose')}</option>
              {[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{t('score', { rating: value })}</option>)}
            </select>
          </label>
        )}
        <label>
          {t(isReview ? 'publicComment' : 'onlyYou')}
          <textarea rows={4} value={body} maxLength={isReview ? 2000 : 4000} required={!isReview}
            onChange={event => { setBody(event.target.value); setStatus('') }} />
        </label>
        <div className="destination-feedback__actions">
          <button type="submit" disabled={isReview ? !rating : !body.trim()}>
            {t(isReview ? 'publish' : 'saveNote')}
          </button>
          {entry && <button type="button" onClick={() => save(true)}>{t('remove')}</button>}
        </div>
      </fieldset>
      {status && <p role={status === 'writeError' ? 'alert' : 'status'}>{t(status)}</p>}
    </form>
  )
}

export default function DestinationFeedback({ countrySlug }) {
  const { t } = useTranslation('destinationFeedback')
  const { user, loading } = useAuth()
  const [page, setPage] = useState(0)
  const [revision, setRevision] = useState(0)
  if (!hasSupabase()) return null

  function refreshReviews() {
    setPage(0)
    setRevision(value => value + 1)
  }

  return (
    <section className="info-panel destination-feedback" aria-labelledby="destination-feedback-heading">
      <h2 id="destination-feedback-heading">{t('title')}</h2>
      <ReviewFeed key={page + '-' + revision} countrySlug={countrySlug} page={page} onPageChange={setPage} />
      {!loading && (user ? (
        <div className="destination-feedback__editors" key={user.id}>
          <EntryEditor countrySlug={countrySlug} userId={user.id} isReview onChange={refreshReviews} />
          <EntryEditor countrySlug={countrySlug} userId={user.id} isReview={false} />
        </div>
      ) : <p><Link to="/login" state={{ returnTo: `/country/${countrySlug}` }}>{t('signIn')}</Link> {t('signInReason')}</p>)}
    </section>
  )
}
