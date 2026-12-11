import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mapboxConfig } from '../config/mapbox'
import { lookupTravelLeg } from '../services/travelRouteTools'
import './tripTools.css'

function RouteLeg({ leg }) {
  const { t } = useTranslation()
  const [lookup, setLookup] = useState(null)
  const [busy, setBusy] = useState(false)
  const current = lookup ?? leg
  async function check() {
    setBusy(true)
    try {
      setLookup(await lookupTravelLeg(leg, { token: mapboxConfig.token, signal: AbortSignal.timeout(6000) }))
    } catch { setLookup({ ...leg, status: 'unavailable' }) }
    finally { setBusy(false) }
  }
  const url = typeof leg.directionsUrl === 'string' && /^https:\/\/(www\.)?google\.com\/maps\//.test(leg.directionsUrl)
    ? leg.directionsUrl : null
  return <li>
    <span>{leg.from} → {leg.to}</span>{' '}
    {current.status === 'routed'
      ? <small>{t('tripTools.mapboxEstimate','Mapbox route estimate')} · {current.distanceKm} km · {current.estimatedMinutes} min</small>
      : Number.isFinite(leg.distanceKm) && <small>{leg.distanceKm} km · {t('tripTools.straight','straight-line distance')}</small>}
    <div className="trip-tools__buttons">
      {url && <a href={url} target="_blank" rel="noreferrer">{t('tripTools.directions','Open directions')}</a>}
      {leg.lookupProfile && mapboxConfig.token && current.status !== 'routed' &&
        <button type="button" onClick={check} disabled={busy}>{busy ? t('tripTools.checking','Checking…') : t('tripTools.lookup','Check route')}</button>}
    </div>
    {lookup && lookup.status !== 'routed' && <small role="status">{t('tripTools.noLiveRoute','A provider route could not be confirmed.')}</small>}
  </li>
}

export default function TripEvidence({ evidence, route }) {
  const { t } = useTranslation()
  if (!evidence && !route) return null
  const weather = evidence?.weather
  const transport = evidence?.transport
  const routeDays = route?.days ?? []
  const forecastText = {
    'no-date': t('tripTools.noDate','Choose travel dates to check the forecast.'),
    'no-location': t('tripTools.noLocation','No forecast location could be identified.'),
    'out-of-range': t('tripTools.outOfRange','These dates are outside the available forecast.'),
    'invalid-date': t('tripTools.invalidDate','The start date is invalid.'),
    unavailable: t('tripTools.noForecast','The forecast service is unavailable.'),
    partial: t('tripTools.partial','The forecast covers part of the trip.'),
  }
  return <details className="trip-tools">
    <summary>{t('tripTools.heading','Route checks and travel sources')}</summary>
    {evidence?.attractionsSource && <p>{t('tripTools.attractions','Attractions')} · {evidence.attractionsSource}</p>}
    {weather && <div>
      <strong>{t('tripTools.forecast','Forecast')}{weather.location ? ' · ' + weather.location : ''}</strong>
      {forecastText[weather.status] && <p>{forecastText[weather.status]}</p>}
      {weather.days?.length > 0 && <>
        <ul>{weather.days.map(d => <li key={d.date}>{d.date} · {d.minC}–{d.maxC} °C
          {Number.isFinite(d.rainPct) && <> · {t('tripTools.rain','Rain probability')} {d.rainPct}%</>}</li>)}</ul>
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
      </>}
    </div>}
    {evidence?.season?.months && <p>{t('tripTools.season','Seasonal guide')} · {evidence.season.months}</p>}
    {transport?.status === 'routed' && <p>{t('tripTools.sample','Sample route')} · {transport.from} → {transport.to} ·
      {' '}{transport.mode} · {transport.distanceKm} km · {transport.durationMinutes} min (Mapbox)</p>}
    {routeDays.map((day, i) => <details key={i} className="trip-tools__day">
      <summary>{t('tripTools.day','Day')} {day.dayNumber ?? i+1}{day.date ? ' · ' + day.date : ''}</summary>
      {day.stops?.length > 0 && <p>{day.stops.map(s => s.name).join(' → ')}</p>}
      
      {day.revised && <p>{t('tripTools.revised','Stop order adjusted to reduce backtracking.')}</p>}
      {day.arrivalLeg && <><strong>{t('tripTools.transfer','Transfer from the previous day')}</strong><ol><RouteLeg leg={day.arrivalLeg} /></ol></>}
      {day.legs?.length > 0 && <ol>{day.legs.map((leg,j) => <RouteLeg key={leg.from + leg.to + j} leg={leg} />)}</ol>}
      {day.warnings?.map((note,j) => <p key={j}>{typeof note === 'string' ? note : note.message}</p>)}
      {day.suggestedStops?.length > 0 && <p>{t('tripTools.suggested','Suggested stop order')} · {day.suggestedStops.map(s => s.name).join(' → ')}</p>}
    </details>)}
    {route?.warnings?.map((note,i) => <p key={i}>{typeof note === 'string' ? note : note.message}</p>)}
  </details>
}
