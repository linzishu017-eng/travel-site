import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../config/supabase'
import landmarks from '../data/curatedAttractions'
import { dateAfter, externalSearch } from '../utils/offerSearch'
import '../i18n/offerSearch'
import './TravelOffers.css'

const places = [...landmarks].sort((a, b) => a.countrySlug.localeCompare(b.countrySlug) || a.name.localeCompare(b.name))

const airportExamples = {
  KUL: 'Kuala Lumpur', SIN: 'Singapore Changi', BKK: 'Bangkok Suvarnabhumi', CGK: 'Jakarta',
  HKG: 'Hong Kong', NRT: 'Tokyo Narita', HND: 'Tokyo Haneda', PEK: 'Beijing Capital', PVG: 'Shanghai Pudong',
  ICN: 'Seoul Incheon', TPE: 'Taipei Taoyuan', DXB: 'Dubai', LHR: 'London Heathrow', CDG: 'Paris Charles de Gaulle',
  FRA: 'Frankfurt', JFK: 'New York JFK', LAX: 'Los Angeles', SFO: 'San Francisco', SYD: 'Sydney',
}

function SearchForm({ user, capabilities }) {
  const { t, i18n } = useTranslation('offerSearch')
  const location = useLocation()
  const [kind, setKind] = useState('flights')
  const [start, setStart] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const active = useRef(null)
  useEffect(() => () => active.current?.abort(), [])
  const today = new Date().toISOString().slice(0, 10)
  const provider = kind === 'flights' ? 'KAYAK' : 'Booking.com'
  const onsite = capabilities[kind]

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
      Object.assign(request, { end: fields.get('end'), latitude: place.latitude, longitude: place.longitude,
        placeName: [place.name, place.regionName, place.countrySlug.replaceAll('-', ' ')].join(', ') })
    }
    const handoff = externalSearch(request)
    if (!handoff) { setError('invalid'); return }
    if (event.nativeEvent.submitter?.value !== 'duffel') {
      window.location.assign(handoff.url)
      return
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
        body: JSON.stringify({ ...request, source: 'duffel' }),
      })
      const body = await response.json()
      if (!response.ok || !Array.isArray(body.offers)) { setError(body.error || 'unavailable'); return }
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
            <label>{t('origin')}<input name="origin" list="offer-airports" placeholder="KUL" pattern="[a-zA-Z]{3}" maxLength={3} autoCapitalize="characters" required /></label>
            <label>{t('destination')}<input name="destination" list="offer-airports" placeholder="SIN" pattern="[a-zA-Z]{3}" maxLength={3} autoCapitalize="characters" required /></label>
            <datalist id="offer-airports">{Object.entries(airportExamples).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</datalist>
          </> : <label>{t('nearby')}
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
          {kind === 'stays' && <label>{t('checkout')}<input name="end" type="date" min={dateAfter(start, 1) ?? today} max={dateAfter(start, 28)} required /></label>}
          <label>{t('adults')}<select name="adults">{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label>
          <button type="submit" value="external">{t('externalSearch', { provider })}</button>
          {user && onsite && <button type="submit" className="offer-secondary" value="duffel">
            {busy ? t('loading') : t(onsite === 'test' ? 'sampleSearch' : 'onsiteSearch')}
          </button>}
        </fieldset>
      </form>
      {!user && onsite && <Link to="/login" state={{ returnTo: location.pathname + location.search }}>
        {t('onsiteLogin', { action: t(onsite === 'test' ? 'sampleSearch' : 'onsiteSearch') })}
      </Link>}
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
  const { user } = useAuth()
  const [onsite, setOnsite] = useState({})
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/travel-offers', { signal: controller.signal })
        if (response.ok) {
          const data = await response.json()
          if (!controller.signal.aborted) setOnsite(data.onsite ?? {})
        }
      } catch { /* The external search does not require an API connection. */ }
    }
    load()
    return () => controller.abort()
  }, [])
  const { t } = useTranslation('offerSearch')
  return (
    <section className="page"><div className="page-card">
      <h1>{t('title')}</h1>
      <SearchForm key={user?.id ?? 'guest'} user={user} capabilities={onsite} />
    </div></section>
  )
}
