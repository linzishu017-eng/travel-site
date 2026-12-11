import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { deduplicateAttractions } from '../utils/attractionDeduplication'
import FavoriteButton from '../components/FavoriteButton'
import { hasMapboxToken, mapboxConfig } from '../config/mapbox'
import { indonesiaMockData } from '../data/indonesia'
import {
  fetchAttractionBySlug,
  fetchAttractionsByCountryId,
} from '../services/attractionsService'
import { fetchBestTimeByAttraction } from '../services/bestTimeService'
import {
  getAttractionCardObjectPosition,
  getAttractionCardUrls,
} from '../data/attractionImageFallbacks'
import { fetchHotelsByAttraction } from '../services/hotelsService'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

const TRANSPORT_MODES = {
  Driving: 'mapbox/driving',
  Walking: 'mapbox/walking',
  Cycling: 'mapbox/cycling',
}

const ROUTE_CALCULATION_ERROR =
  'Route could not be calculated. The selected attraction may not be reachable by this transport mode.'

function hasCoordinates(attraction) {
  return (
    typeof attraction?.latitude === 'number' &&
    typeof attraction?.longitude === 'number'
  )
}

function formatDistance(meters) {
  return `${(meters / 1000).toFixed(1)} km`
}

function formatDuration(seconds) {
  const totalMinutes = Math.max(1, Math.round(seconds / 60))
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) return `${totalMinutes} min`
  if (minutes === 0) return `${hours} hr`
  return `${hours} hr ${minutes} min`
}

function toLeafletPosition(coordinates) {
  return [coordinates[1], coordinates[0]]
}

function getRoutePositions(route) {
  return route.geometry.coordinates.map(toLeafletPosition)
}

function hasRouteGeometry(route) {
  return (
    route?.geometry?.type === 'LineString' &&
    Array.isArray(route.geometry.coordinates) &&
    route.geometry.coordinates.length > 1
  )
}

async function fetchMapboxJson(url, fallbackMessage) {
  const response = await fetch(url)
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(fallbackMessage)
  return data
}

function StarRating({ rating }) {
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  const empty = 5 - full - (half ? 1 : 0)
  return (
    <span className="hotel-card__stars" aria-label={`${rating} out of 5`}>
      {'★'.repeat(full)}
      {half ? '½' : ''}
      {'☆'.repeat(empty)}
      <span className="hotel-card__rating-num">{rating.toFixed(1)}</span>
    </span>
  )
}

function hasBookingUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function RecommendedHotels({ hotels, isLoading, attractionSlug, attractionName }) {
  const { t } = useTranslation()
  if (isLoading) {
    return <p className="panel-placeholder">{t('attraction.loadingHotels')}</p>
  }
  if (!hotels || hotels.length === 0) {
    return (
      <p className="panel-placeholder">{t('attraction.hotelsEmpty')}</p>
    )
  }
  return (
    <ul className="hotel-list">
      {hotels.map((hotel) => (
        <li key={hotel.id} className="hotel-card">
          {hotel.imageUrl ? (
            <img
              src={hotel.imageUrl}
              alt={hotel.name}
              className="hotel-card__image"
            />
          ) : (
            <div className="hotel-card__image" aria-hidden="true" />
          )}
          <div className="hotel-card__body">
            <div className="hotel-card__top">
              <span className="hotel-card__name">{hotel.name}</span>
              <div className="hotel-card__top-right">
                <span className="hotel-card__price">{hotel.priceRange}</span>
                <FavoriteButton
                  type="hotels"
                  size="sm"
                  item={{
                    id: hotel.id,
                    name: hotel.name,
                    attractionSlug,
                    attractionName,
                  }}
                />
              </div>
            </div>
            <div className="hotel-card__meta">
              <span className="hotel-card__area">{hotel.area}</span>
              <span className="hotel-card__price-label">{hotel.priceLabel}</span>
            </div>
            <StarRating rating={hotel.rating} />
            <p className="hotel-card__reason">{hotel.reason}</p>
            {hasBookingUrl(hotel.bookingUrl) && (
              <a
                href={hotel.bookingUrl}
                className="hotel-card__link"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t('attraction.viewDeal')} · ${hotel.name}`}
              >
                {t('attraction.viewDeal')}
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

function BestTimeToVisit({ data, isLoading }) {
  const { t } = useTranslation()
  if (isLoading) {
    return <p className="panel-placeholder">{t('attraction.loadingBestTime')}</p>
  }
  if (!data) {
    return <p className="panel-placeholder">{t('attraction.bestTimeEmpty')}</p>
  }
  const { bestMonths, weatherNotes, crowdLevel, reason } = data
  return (
    <div className="best-time">
      <div className="best-time__months">
        {bestMonths.map((month) => (
          <span key={month} className="best-time__month-pill">
            {month}
          </span>
        ))}
      </div>
      <p className="best-time__reason">{reason}</p>
      <div className="best-time__row">
        <span className="best-time__label">{t('attraction.weatherLabel')}</span>
        <span className="best-time__value">{weatherNotes}</span>
      </div>
      <div className="best-time__row">
        <span className="best-time__label">{t('attraction.crowdLabel')}</span>
        <span
          className={`best-time__crowd best-time__crowd--${crowdLevel.toLowerCase()}`}
        >
          {crowdLevel}
        </span>
      </div>
    </div>
  )
}

function RouteBounds({ positions }) {
  const map = useMap()
  useEffect(() => {
    if (positions.length > 1) map.fitBounds(positions, { padding: [24, 24] })
  }, [map, positions])
  return null
}

function RouteMap({ route }) {
  const { t } = useTranslation()
  const positions = getRoutePositions(route)
  const startPosition = positions[0]
  const destinationPosition = positions[positions.length - 1]
  return (
    <div className="route-map" aria-label="Route map">
      <MapContainer
        center={startPosition}
        zoom={10}
        scrollWheelZoom={false}
        className="route-leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <RouteBounds positions={positions} />
        <Polyline
          positions={positions}
          pathOptions={{ color: '#2563eb', opacity: 0.88, weight: 5 }}
        />
        <Marker position={startPosition}>
          <Popup>{t('attraction.startingLocation')}</Popup>
        </Marker>
        <Marker position={destinationPosition}>
          <Popup>{t('attraction.routeDestPopup')}</Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}

export default function Attraction() {
  const { id } = useParams()
  return <AttractionDetails key={id} id={id} />
}

function AttractionDetails({ id }) {
  const { t } = useTranslation()

  // Seed state from mock data so the page renders instantly while loading.
  const mockAttraction =
    indonesiaMockData.attractions.find((a) => a.id === id) ?? null

  const [attraction, setAttraction] = useState(mockAttraction)
  const [hotels, setHotels] = useState(mockAttraction?.hotels ?? [])
  const [bestTimeToVisit, setBestTimeToVisit] = useState(
    mockAttraction?.bestTimeToVisit ?? null,
  )
  const [isLoading, setIsLoading] = useState(true)
  // heroState.slug tracks which attraction the urlIdx belongs to;
  // when the slug changes the index resets to 0 without a useEffect.
  const [heroState, setHeroState] = useState({ slug: '', urlIdx: 0 })
  const heroSlug = attraction?.slug ?? ''
  const heroUrlIdx = heroState.slug === heroSlug ? heroState.urlIdx : 0

  const heroUrls = useMemo(
    () => getAttractionCardUrls(attraction ?? {}, null),
    [attraction],
  )
  const heroSrc = heroUrls[heroUrlIdx] ?? null
  const handleHeroErr = useCallback(
    () => setHeroState({ slug: heroSlug, urlIdx: heroUrlIdx + 1 }),
    [heroSlug, heroUrlIdx],
  )
  const heroObjectPos = getAttractionCardObjectPosition(heroSlug)

  const [countryAttractions, setCountryAttractions] = useState([])
  const [startAttrId, setStartAttrId] = useState('')
  const [transportMode, setTransportMode] = useState('Driving')
  const [routeResult, setRouteResult] = useState(null)
  const [routeError, setRouteError] = useState('')
  const [fetchError, setFetchError] = useState('')
  const [isPlanningRoute, setIsPlanningRoute] = useState(false)
  const isMapboxConfigured = hasMapboxToken()

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setFetchError('')

      try {
        // Step 1 — fetch attraction by slug; falls back to mock automatically.
        const attrData = await fetchAttractionBySlug(id)
        if (cancelled) return
        setAttraction(attrData)
        if (!attrData) return

        // Step 2 — use the Supabase UUID (or slug for mock) for related queries.
        const attrUuid = attrData.id

        const [hotelData, bestTime, siblingAttrs] = await Promise.all([
          fetchHotelsByAttraction(attrUuid, id),
          fetchBestTimeByAttraction(attrUuid, id),
          fetchAttractionsByCountryId(attrData?.countryId ?? null),
        ])

        if (cancelled) return
        setHotels(hotelData)
        setBestTimeToVisit(bestTime)

        // Build sibling list: same country, excluding self, same-region first.
        const currentRegion = attrData?.region ?? ''
        const siblings = siblingAttrs
          .filter((a) => a.id !== attrUuid)
          .sort((a, b) => {
            const aHome = a.region === currentRegion ? 0 : 1
            const bHome = b.region === currentRegion ? 0 : 1
            if (aHome !== bHome) return aHome - bHome
            return a.name.localeCompare(b.name)
          })
        setCountryAttractions(deduplicateAttractions(siblings))
      } catch {
        if (!cancelled) setFetchError(t('attraction.fetchError'))
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [id, t])

  async function handlePlanRoute(event) {
    event.preventDefault()
    setRouteError('')
    setRouteResult(null)

    if (!isMapboxConfigured) {
      setRouteError(t('attraction.routeNoMapbox'))
      return
    }
    if (!startAttrId) {
      setRouteError(t('attraction.routeSelectStart'))
      return
    }
    if (!hasCoordinates(attraction)) {
      setRouteError(t('attraction.routeNoCoords'))
      return
    }

    const startAttr = countryAttractions.find((a) => a.id === startAttrId)
    if (!startAttr) {
      setRouteError(t('attraction.routeCalcError'))
      return
    }

    setIsPlanningRoute(true)

    try {
      // Use stored coordinates directly; geocode attraction name only as fallback.
      let startCoordinates
      if (hasCoordinates(startAttr)) {
        startCoordinates = [startAttr.longitude, startAttr.latitude]
      } else {
        const geocodeParams = new URLSearchParams({
          q: startAttr.name,
          access_token: mapboxConfig.token,
          limit: '1',
        })
        const geocodeData = await fetchMapboxJson(
          `https://api.mapbox.com/search/geocode/v6/forward?${geocodeParams}`,
          ROUTE_CALCULATION_ERROR,
        )
        startCoordinates = geocodeData.features?.[0]?.geometry?.coordinates
        if (
          !Array.isArray(startCoordinates) ||
          typeof startCoordinates[0] !== 'number'
        ) {
          throw new Error(ROUTE_CALCULATION_ERROR)
        }
      }

      const profile = TRANSPORT_MODES[transportMode]
      const coordinates = [
        `${startCoordinates[0]},${startCoordinates[1]}`,
        `${attraction.longitude},${attraction.latitude}`,
      ].join(';')
      const directionsParams = new URLSearchParams({
        access_token: mapboxConfig.token,
        geometries: 'geojson',
        overview: 'simplified',
      })
      const directionsUrl = `https://api.mapbox.com/directions/v5/${profile}/${coordinates}?${directionsParams}`
      const directionsData = await fetchMapboxJson(directionsUrl, ROUTE_CALCULATION_ERROR)
      const route = directionsData.routes?.[0]

      if (!hasRouteGeometry(route)) throw new Error(ROUTE_CALCULATION_ERROR)

      setRouteResult({
        distance:      formatDistance(route.distance),
        estimatedTime: formatDuration(route.duration),
        mode:          transportMode,
        startName:     startAttr.name,
        route,
      })
    } catch {
      setRouteError(t('attraction.routeCalcError'))
    } finally {
      setIsPlanningRoute(false)
    }
  }

  if (!attraction) {
    return (
      <section className="page">
        <div className="page-card page-card--wide attraction-detail">
          <p className="page-eyebrow">{t('attraction.eyebrow')}</p>
          <h1>{isLoading ? t('attraction.loading') : t('attraction.notFound')}</h1>
          {!isLoading && (
            <p className="page-description">
              {t('attraction.dataNotAdded')}
            </p>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-card page-card--wide attraction-detail">
        <p className="page-eyebrow">{t('attraction.eyebrow')}</p>
        <div className="page-title-row">
          <h1>{attraction.name}</h1>
          <FavoriteButton
            type="attractions"
            item={{
              id: attraction.slug ?? attraction.id,
              name: attraction.name,
              slug: attraction.slug ?? attraction.id,
            }}
          />
        </div>
        <p className="page-description">{attraction.region}</p>

        {fetchError ? (
          <p className="fetch-error" role="alert">
            {fetchError}
          </p>
        ) : null}

        {heroSrc ? (
          <img
            src={heroSrc}
            alt={attraction.name}
            className="attraction-hero-image"
            style={{ objectPosition: heroObjectPos }}
            onError={handleHeroErr}
          />
        ) : (
          <div className="attraction-image-placeholder" aria-hidden="true" />
        )}

        <section className="attraction-summary">
          <h2>{t('attraction.aboutHeading')}</h2>
          <p>
            {attraction.description || t('attraction.noDescription')}
          </p>
        </section>

        <div className="attraction-sections">
          <section className="info-panel">
            <h2>{t('attraction.hotelsHeading')}</h2>
            <RecommendedHotels
              hotels={hotels}
              isLoading={isLoading}
              attractionSlug={attraction.slug ?? attraction.id}
              attractionName={attraction.name}
            />
          </section>

          <section className="info-panel">
            <h2>{t('attraction.routePlannerHeading')}</h2>
            {!isMapboxConfigured ? (
              <p className="route-warning">
                {t('attraction.routeMapboxMissing')}
              </p>
            ) : null}
            {!isLoading && countryAttractions.length === 0 ? (
              <p className="route-warning">
                {t('attraction.routePlannerNeedMore')}
              </p>
            ) : (
              <form className="route-planner" onSubmit={handlePlanRoute}>
                <label className="route-field">
                  <span>{t('attraction.routeStartLabel')}</span>
                  <select
                    value={startAttrId}
                    onChange={(e) => setStartAttrId(e.target.value)}
                    disabled={isPlanningRoute || isLoading}
                  >
                    <option value="">{t('attraction.routeStartPlaceholder')}</option>
                    {countryAttractions.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}{a.region ? ` — ${a.region}` : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="route-field">
                  <span>{t('attraction.routeDestLabel')}</span>
                  <input type="text" value={attraction.name} readOnly />
                </label>

                <label className="route-field">
                  <span>{t('attraction.routeModeLabel')}</span>
                  <select
                    value={transportMode}
                    onChange={(e) => setTransportMode(e.target.value)}
                    disabled={isPlanningRoute}
                  >
                    {Object.keys(TRANSPORT_MODES).map((m) => (
                      <option key={m} value={m}>{t(`attraction.transport${m}`)}</option>
                    ))}
                  </select>
                </label>

                <button
                  className="route-planner__button"
                  type="submit"
                  disabled={isPlanningRoute || isLoading}
                >
                  {isPlanningRoute ? t('attraction.routePlanning') : t('attraction.routePlan')}
                </button>
              </form>
            )}

            {routeError ? (
              <p className="route-error" role="alert">
                {routeError}
              </p>
            ) : null}

            {routeResult ? (
              <>
                <div className="route-result" aria-live="polite">
                  {routeResult.startName ? (
                    <div>
                      <span>{t('attraction.routeFrom')}</span>
                      <strong>{routeResult.startName}</strong>
                    </div>
                  ) : null}
                  <div>
                    <span>{t('attraction.routeTo')}</span>
                    <strong>{attraction.name}</strong>
                  </div>
                  <div>
                    <span>{t('attraction.routeDistance')}</span>
                    <strong>{routeResult.distance}</strong>
                  </div>
                  <div>
                    <span>{t('attraction.routeTime')}</span>
                    <strong>{routeResult.estimatedTime}</strong>
                  </div>
                  <div>
                    <span>{t('attraction.routeMode')}</span>
                    <strong>{t(`attraction.transport${routeResult.mode}`)}</strong>
                  </div>
                </div>
                <RouteMap route={routeResult.route} />
              </>
            ) : null}
          </section>

          <section className="info-panel">
            <h2>{t('attraction.bestTimeHeading')}</h2>
            <BestTimeToVisit data={bestTimeToVisit} isLoading={isLoading} />
          </section>
        </div>
      </div>
    </section>
  )
}
