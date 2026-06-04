import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { useEffect, useState } from 'react'
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet'
import { useParams } from 'react-router-dom'
import FavoriteButton from '../components/FavoriteButton'
import { hasMapboxToken, mapboxConfig } from '../config/mapbox'
import { indonesiaMockData } from '../data/indonesia'
import {
  fetchAttractionBySlug,
  fetchAttractionsByCountryId,
} from '../services/attractionsService'
import { fetchBestTimeByAttraction } from '../services/bestTimeService'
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

function RecommendedHotels({ hotels, isLoading, attractionSlug, attractionName }) {
  if (isLoading) {
    return <p className="panel-placeholder">Loading hotels…</p>
  }
  if (!hotels || hotels.length === 0) {
    return (
      <p className="panel-placeholder">Hotel recommendations not added yet.</p>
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
            {hotel.bookingUrl && (
              <a
                href={hotel.bookingUrl}
                className="hotel-card__link"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View deal for ${hotel.name}`}
              >
                View Deal
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

function BestTimeToVisit({ data, isLoading }) {
  if (isLoading) {
    return <p className="panel-placeholder">Loading best time data…</p>
  }
  if (!data) {
    return <p className="panel-placeholder">Best time data not added yet.</p>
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
        <span className="best-time__label">Weather</span>
        <span className="best-time__value">{weatherNotes}</span>
      </div>
      <div className="best-time__row">
        <span className="best-time__label">Crowd level</span>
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
          <Popup>Starting location</Popup>
        </Marker>
        <Marker position={destinationPosition}>
          <Popup>Destination</Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}

export default function Attraction() {
  const { id } = useParams()   // "id" is the slug, e.g. "mount-bromo"

  // Seed state from mock data so the page renders instantly while loading.
  const mockAttraction =
    indonesiaMockData.attractions.find((a) => a.id === id) ?? null

  const [attraction, setAttraction] = useState(mockAttraction)
  const [hotels, setHotels] = useState(mockAttraction?.hotels ?? [])
  const [bestTimeToVisit, setBestTimeToVisit] = useState(
    mockAttraction?.bestTimeToVisit ?? null,
  )
  const [isLoading, setIsLoading] = useState(true)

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
        if (attrData) setAttraction(attrData)

        // Step 2 — use the Supabase UUID (or slug for mock) for related queries.
        const attrUuid = attrData?.id ?? id

        const [hotelData, bestTime, siblingAttrs] = await Promise.all([
          fetchHotelsByAttraction(attrUuid, id),
          fetchBestTimeByAttraction(attrUuid, id),
          fetchAttractionsByCountryId(attrData?.countryId ?? null),
        ])

        if (cancelled) return
        if (hotelData.length > 0) setHotels(hotelData)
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
        setCountryAttractions(siblings)
      } catch {
        if (!cancelled) setFetchError('Some data could not be loaded.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [id])

  async function handlePlanRoute(event) {
    event.preventDefault()
    setRouteError('')
    setRouteResult(null)

    if (!isMapboxConfigured) {
      setRouteError('Add a Mapbox token before planning a route.')
      return
    }
    if (!startAttrId) {
      setRouteError('Please select a starting attraction.')
      return
    }
    if (!hasCoordinates(attraction)) {
      setRouteError('This attraction does not have route coordinates yet.')
      return
    }

    const startAttr = countryAttractions.find((a) => a.id === startAttrId)
    if (!startAttr) {
      setRouteError(ROUTE_CALCULATION_ERROR)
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
    } catch (error) {
      setRouteError(
        error instanceof Error ? error.message : ROUTE_CALCULATION_ERROR,
      )
    } finally {
      setIsPlanningRoute(false)
    }
  }

  if (!attraction) {
    return (
      <section className="page">
        <div className="page-card page-card--wide attraction-detail">
          <p className="page-eyebrow">Details</p>
          <h1>{isLoading ? 'Loading…' : 'Attraction not found'}</h1>
          {!isLoading && (
            <p className="page-description">
              Data not added yet for this attraction.
            </p>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-card page-card--wide attraction-detail">
        <p className="page-eyebrow">Details</p>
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

        {attraction.imageUrl ? (
          <img
            src={attraction.imageUrl}
            alt={attraction.name}
            className="attraction-hero-image"
          />
        ) : (
          <div className="attraction-image-placeholder" aria-hidden="true" />
        )}

        <section className="attraction-summary">
          <h2>About This Attraction</h2>
          <p>
            {attraction.description ||
              'A short destination description will be added here once real content is available.'}
          </p>
        </section>

        <div className="attraction-sections">
          <section className="info-panel">
            <h2>Recommended Hotels</h2>
            <RecommendedHotels
              hotels={hotels}
              isLoading={isLoading}
              attractionSlug={attraction.slug ?? attraction.id}
              attractionName={attraction.name}
            />
          </section>

          <section className="info-panel">
            <h2>Route Planner</h2>
            {!isMapboxConfigured ? (
              <p className="route-warning">
                Mapbox is not configured yet. Add VITE_MAPBOX_TOKEN to your
                local .env file when you are ready to connect route planning.
              </p>
            ) : null}
            {!isLoading && countryAttractions.length === 0 ? (
              <p className="route-warning">
                Route planning is available after more attractions are added for this country.
              </p>
            ) : (
              <form className="route-planner" onSubmit={handlePlanRoute}>
                <label className="route-field">
                  <span>Starting attraction</span>
                  <select
                    value={startAttrId}
                    onChange={(e) => setStartAttrId(e.target.value)}
                    disabled={isPlanningRoute || isLoading}
                  >
                    <option value="">Choose starting attraction…</option>
                    {countryAttractions.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}{a.region ? ` — ${a.region}` : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="route-field">
                  <span>Destination</span>
                  <input type="text" value={attraction.name} readOnly />
                </label>

                <label className="route-field">
                  <span>Transport mode</span>
                  <select
                    value={transportMode}
                    onChange={(e) => setTransportMode(e.target.value)}
                    disabled={isPlanningRoute}
                  >
                    {Object.keys(TRANSPORT_MODES).map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>

                <button
                  className="route-planner__button"
                  type="submit"
                  disabled={isPlanningRoute || isLoading}
                >
                  {isPlanningRoute ? 'Planning…' : 'Plan Route'}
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
                      <span>From</span>
                      <strong>{routeResult.startName}</strong>
                    </div>
                  ) : null}
                  <div>
                    <span>To</span>
                    <strong>{attraction.name}</strong>
                  </div>
                  <div>
                    <span>Distance</span>
                    <strong>{routeResult.distance}</strong>
                  </div>
                  <div>
                    <span>Estimated Time</span>
                    <strong>{routeResult.estimatedTime}</strong>
                  </div>
                  <div>
                    <span>Mode</span>
                    <strong>{routeResult.mode}</strong>
                  </div>
                </div>
                <RouteMap route={routeResult.route} />
              </>
            ) : null}
          </section>

          <section className="info-panel">
            <h2>Best Time to Visit</h2>
            <BestTimeToVisit data={bestTimeToVisit} isLoading={isLoading} />
          </section>
        </div>
      </div>
    </section>
  )
}
