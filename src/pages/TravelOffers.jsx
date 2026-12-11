import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../config/supabase'
import landmarks from '../data/curatedAttractions'
import '../i18n/offerSearch'
import './TravelOffers.css'

const places = [...landmarks].sort((a, b) => a.countrySlug.localeCompare(b.countrySlug) || a.name.localeCompare(b.name))

function SearchForm() {
  const { t, i18n } = useTranslation('offerSearch')
  const [kind, setKind] = useState('flights')
  const [start, setStart] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const active = useRef(null)
  useEffect(() => () => active.current?.abort(), [])
  const today = new Date().toISOString().slice(0, 10)
  const minEnd = start && Number.isFinite(Date.parse(start))
    ? new Date(Date.parse(start) + 86400000).toISOString().slice(0, 10) : today

  async function search(event) {
    event.preventDefault()
    if (busy || active.current) return
    const fields = new FormData(event.currentTarget)
    const request = { kind, start, adults: Number(fields.get('adults')) }
    if (kind === 'flights') {
      request.origin = fields.get('origin').trim().toUpperCase()
      request.destination = fields.get('destination').trim().toUpperCase()
    } else {
      const place = places.find((item) => item.countrySlug + '/' + item.slug === fields.get('place'))
      if (!place) return
      Object.assign(request, { end: fields.get('end'), latitude: place.latitude, longitude: place.longitude })
    }
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setResult(null)
    setError('')
    try {
      const { data } = await supabase.auth.getSession()
      if (controller.signal.aborted) return
      if (!data.session) { setError('auth'); return }
      const response = await fetch('/api/travel-offers', {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session.access_token}` },
        body: JSON.stringify(request),
      })
      const body = await response.json()
      if (!response.ok) { setError(body.error || 'unavailable'); return }
      setResult(body)
    } catch {
      if (!controller.signal.aborted) setError('unavailable')
    } finally {
      if (!controller.signal.aborted) setBusy(false)
      active.current = null
    }
  }
  return (
    <>
      <form onSubmit={search} onChange={() => { setResult(null); setError('') }}>
        <fieldset className="offer-search-fields" disabled={busy}>
          <label>{t('type')}
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="flights">{t('flights')}</option><option value="stays">{t('stays')}</option>
            </select>
          </label>
          {kind === 'flights' ? <>
            <label>{t('origin')}<input name="origin" placeholder="KUL" pattern="[a-zA-Z]{3}" maxLength={3} required /></label>
            <label>{t('destination')}<input name="destination" placeholder="SIN" pattern="[a-zA-Z]{3}" maxLength={3} required /></label>
          </> : <label>{t('place')}
            <select name="place" defaultValue="" required>
              <option value="" disabled>—</option>
              {places.map((p) => <option key={p.countrySlug + '/' + p.slug} value={p.countrySlug + '/' + p.slug}>
                {p.countrySlug.replaceAll('-', ' ')} · {p.regionName} · {p.name}
              </option>)}
            </select>
          </label>}
          <label>{t(kind === 'flights' ? 'depart' : 'checkin')}
            <input name="start" type="date" value={start} onChange={(e) => setStart(e.target.value)} min={today} required />
          </label>
          {kind === 'stays' && <label>{t('checkout')}<input name="end" type="date" min={minEnd} required /></label>}
          <label>{t('adults')}<select name="adults">{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label>
          <button type="submit">{t(busy ? 'loading' : 'search')}</button>
        </fieldset>
      </form>
      {error && <p role="alert">{t(error, { defaultValue: t('unavailable') })}</p>}
      {result && <section aria-live="polite" className="offer-results">
        <p><strong>{result.mode === 'test' ? t('test') : 'Duffel'}</strong>
          {' · '}{new Date(result.checked).toLocaleString(i18n.resolvedLanguage)}</p>
        {result.offers.length === 0 ? <p>{t('empty')}</p> : <>
          <p>{t(kind === 'flights' ? 'flightTotal' : 'stayTotal')}</p>
          <ul>{result.offers.map((offer) => (
            <li key={offer.id}>
              <strong>{offer.title}</strong>{' · '}
              <bdi>{new Intl.NumberFormat(i18n.resolvedLanguage, { style: 'currency', currencyDisplay: 'code',
                currency: offer.currency }).format(Number(offer.amount))}</bdi>
              {offer.expires && <div>{t('expires')} · <time dateTime={offer.expires}>{new Date(offer.expires).toLocaleString(i18n.resolvedLanguage)}</time></div>}
              {offer.segments.map((leg, i) => <div key={i}><bdi>{leg.origin} → {leg.destination}</bdi>
                {' · '}{leg.operator}{' · '}<bdi>{leg.depart?.replace('T', ' ')} → {leg.arrive?.replace('T', ' ')}</bdi>
              </div>)}
            </li>
          ))}</ul>
        </>}
      </section>}
    </>
  )
}

export default function TravelOffers() {
  const { user, loading } = useAuth()
  const location = useLocation()
  const { t } = useTranslation('offerSearch')
  return (
    <section className="page"><div className="page-card">
      <h1>{t('title')}</h1>
      {loading ? <p role="status">{t('loading')}</p>
        : user ? <SearchForm key={user.id} />
          : <Link to="/login" state={{ returnTo: location.pathname + location.search }}>{t('auth')}</Link>}
    </div></section>
  )
}
