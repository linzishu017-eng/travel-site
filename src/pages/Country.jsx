import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { useCallback, useEffect, useState } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link, useNavigate, useParams } from 'react-router-dom'
import FavoriteButton from '../components/FavoriteButton'
import { ISO_COUNTRY_CENTERS } from '../data/countryCenters'
import { lookupCountry } from '../data/countriesDataset'
import { indonesiaMockData } from '../data/indonesia'
import { fetchCountryBySlug } from '../services/countriesService'
import { fetchRegionsByCountrySlug } from '../services/regionsService'
import { fetchAttractionsByCountry } from '../services/attractionsService'
import {
  getCountryHeroUrls,
  getHeroObjectPosition,
} from '../data/countryHeroImages'
import { getCountryFacts } from '../data/countryFacts'
import { getCountryOverview } from '../data/countryOverviews'
import { getCountryBestTime } from '../data/countryBestTime'
import { mapboxConfig, hasMapboxToken } from '../config/mapbox'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

// Shown only when no country match can be found at all.
const DEFAULT_MAP_VIEW = { center: [20, 0], zoom: 2 }

const TRANSPORT_MODES = {
  Driving: 'mapbox/driving',
  Walking: 'mapbox/walking',
  Cycling: 'mapbox/cycling',
}

const ROUTE_CALCULATION_ERROR =
  'Route could not be calculated. The selected attraction may not be reachable by this transport mode.'

// Static mock data for countries that have local fixture files.
// Map coordinates are NOT stored here — they come from ISO_COUNTRY_CENTERS.
const COUNTRY_META = {
  indonesia: {
    name: 'Indonesia',
    regions: indonesiaMockData.regions,
  },
}

// Resolve the URL param to a canonical slug.
// Uses the full dataset so every ISO-2, ISO-3, slug, and alias is handled.
function normalizeCountryId(id) {
  const decoded = decodeURIComponent(id ?? '').toLowerCase().trim()
  const entry = lookupCountry(decoded)
  return entry?.slug ?? decoded
}

function formatCountryId(id) {
  return id
    .replaceAll('-', ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase())
}

function hasCoordinates(a) {
  return typeof a.latitude === 'number' && typeof a.longitude === 'number'
}


// Resolve map view for a country.
// Priority: rawId (ISO A3 from URL) → normalizedId (alias/slug) → world default.
function getStaticMapView(rawId, normalizedId) {
  // First try the existing ISO_COUNTRY_CENTERS lookup (fast path).
  const fromCenters =
    ISO_COUNTRY_CENTERS[rawId] ??
    ISO_COUNTRY_CENTERS[normalizedId]

  if (fromCenters) return fromCenters

  // Fall back to the dataset center (covers any new entries added there).
  const entry = lookupCountry(rawId) ?? lookupCountry(normalizedId)
  if (entry) return { center: entry.center, zoom: entry.zoom }

  return DEFAULT_MAP_VIEW
}

const FACT_ITEMS = [
  { key: 'capital',    icon: '🏛️',  label: 'Capital' },
  { key: 'population', icon: '👥',  label: 'Population' },
  { key: 'currency',   icon: '💱',  label: 'Currency' },
  { key: 'language',   icon: '🗣️',  label: 'Language' },
  { key: 'timezone',   icon: '🕐',  label: 'Timezone' },
  { key: 'continent',  icon: '🌍',  label: 'Continent' },
  { key: 'bestTime',   icon: '📅',  label: 'Best Time To Visit', highlight: true },
]

// Build the initial facts state from static data for a given slug + dataset entry.
function buildInitialFacts(slug, entry) {
  const staticFacts = getCountryFacts(slug)
  return {
    capital:    null,
    population: null,
    currency:   null,
    language:   null,
    timezone:   null,
    continent:  entry?.region ?? null,
    bestTime:   null,
    ...staticFacts,
  }
}

// ── Route planner helpers ─────────────────────────────────────────────────────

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

// Returns [lng, lat] — uses stored coords directly or geocodes as fallback.
async function resolveAttractionCoords(attraction) {
  if (
    typeof attraction.latitude === 'number' &&
    typeof attraction.longitude === 'number'
  ) {
    return [attraction.longitude, attraction.latitude]
  }
  const params = new URLSearchParams({
    q: attraction.name,
    access_token: mapboxConfig.token,
    limit: '1',
  })
  const data = await fetchMapboxJson(
    `https://api.mapbox.com/search/geocode/v6/forward?${params}`,
    ROUTE_CALCULATION_ERROR,
  )
  const coords = data.features?.[0]?.geometry?.coordinates
  if (!Array.isArray(coords) || typeof coords[0] !== 'number') {
    throw new Error(ROUTE_CALCULATION_ERROR)
  }
  return coords
}

// ── Route map inner components ────────────────────────────────────────────────

function RouteBounds({ positions }) {
  const map = useMap()
  useEffect(() => {
    if (positions.length > 1) map.fitBounds(positions, { padding: [24, 24] })
  }, [map, positions])
  return null
}

function RouteMap({ route }) {
  const positions = getRoutePositions(route)
  return (
    <div className="route-map" aria-label="Route map">
      <MapContainer
        center={positions[0]}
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
        <Marker position={positions[0]}>
          <Popup>Starting point</Popup>
        </Marker>
        <Marker position={positions[positions.length - 1]}>
          <Popup>Destination</Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}

export default function Country() {
  const { id } = useParams()
  const navigate = useNavigate()
  // rawId: decoded URL param as-is (usually ISO A3 e.g. "fra", "gbr").
  const rawId = decodeURIComponent(id ?? '').toLowerCase()
  // normalizedId: after alias resolution (e.g. "fra" → "france", "twn" → "taiwan").
  const normalizedId = normalizeCountryId(id)

  const meta = COUNTRY_META[normalizedId] ?? null

  // Resolve initial display values from the local dataset (no network needed).
  const datasetEntry = lookupCountry(rawId) ?? lookupCountry(normalizedId)

  const [countryName, setCountryName] = useState(
    meta?.name ?? datasetEntry?.name ?? formatCountryId(normalizedId),
  )
  const [heroUrls, setHeroUrls] = useState(() => getCountryHeroUrls(normalizedId))
  const [heroUrlIdx, setHeroUrlIdx] = useState(0)
  const [regions, setRegions] = useState(meta?.regions ?? [])
  const [attractions, setAttractions] = useState(
    normalizedId === 'indonesia' ? indonesiaMockData.attractions : [],
  )
  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [facts, setFacts] = useState(() => buildInitialFacts(normalizedId, datasetEntry))
  const [overview, setOverview] = useState(() => getCountryOverview(normalizedId))
  const [bestTimeDetail, setBestTimeDetail] = useState(() => getCountryBestTime(normalizedId))

  // mapView: starts from ISO static dataset; may be upgraded by Supabase data.
  // mapKey: changing this value forces MapContainer to re-mount with the new centre.
  const [mapView, setMapView] = useState(() => getStaticMapView(rawId, normalizedId))
  const [mapKey, setMapKey] = useState(() => `${normalizedId}-static`)

  const isMapboxConfigured = hasMapboxToken()
  const [routeStartId,    setRouteStartId]    = useState('')
  const [routeEndId,      setRouteEndId]      = useState('')
  const [routeMode,       setRouteMode]       = useState('Driving')
  const [routeResult,     setRouteResult]     = useState(null)
  const [routeError,      setRouteError]      = useState('')
  const [isRoutePlanning, setIsRoutePlanning] = useState(false)

  const handleHeroError = useCallback(() => {
    setHeroUrlIdx((idx) => idx + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    // Immediately apply the correct static centre for this country (handles
    // in-place navigation where the component instance is reused).
    const staticView = getStaticMapView(rawId, normalizedId)
    const hasStaticMatch = staticView !== DEFAULT_MAP_VIEW
    setMapView(staticView)
    setMapKey(`${normalizedId}-static`)

    // Reset display values for the new country.
    const entry = lookupCountry(rawId) ?? lookupCountry(normalizedId)
    setCountryName(
      COUNTRY_META[normalizedId]?.name ?? entry?.name ?? formatCountryId(normalizedId),
    )
    setHeroUrls(getCountryHeroUrls(normalizedId))
    setHeroUrlIdx(0)
    setFacts(buildInitialFacts(normalizedId, entry))
    setOverview(getCountryOverview(normalizedId))
    setBestTimeDetail(getCountryBestTime(normalizedId))
    setRouteStartId('')
    setRouteEndId('')
    setRouteResult(null)
    setRouteError('')

    async function load() {
      setIsLoading(true)
      setFetchError('')

      try {
        const [countryData, regionData, attractionData] = await Promise.all([
          fetchCountryBySlug(normalizedId),
          fetchRegionsByCountrySlug(normalizedId),
          fetchAttractionsByCountry(normalizedId),
        ])

        if (cancelled) return

        // Supabase data takes priority over dataset defaults.
        if (countryData?.name) setCountryName(countryData.name)
        // Rebuild hero URL cascade now that Supabase data is available.
        const supabaseImg =
          countryData?.imageUrl && !countryData._fromDataset
            ? countryData.imageUrl
            : null
        setHeroUrls(getCountryHeroUrls(normalizedId, supabaseImg))
        setHeroUrlIdx(0)
        if (regionData.length > 0) setRegions(regionData.map((r) => r.name))
        if (attractionData.length > 0) setAttractions(attractionData)

        // Overlay any facts fields that Supabase returned (null fields are ignored
        // so the static countryFacts.js values are preserved as fallback).
        if (countryData) {
          setFacts((prev) => ({
            ...prev,
            ...(countryData.capital    != null && { capital:    countryData.capital }),
            ...(countryData.population != null && { population: countryData.population }),
            ...(countryData.currency   != null && { currency:   countryData.currency }),
            ...(countryData.language   != null && { language:   countryData.language }),
            ...(countryData.timezone   != null && { timezone:   countryData.timezone }),
            ...(countryData.continent  != null && { continent:  countryData.continent }),
            ...(countryData.bestTime   != null && { bestTime:   countryData.bestTime }),
          }))
          // Supabase description wins over the static overview when present.
          if (countryData.description) setOverview(countryData.description)
        }

        // --- Map centre resolution from Supabase ---
        if (countryData) {
          const { centerLat, centerLng, mapZoom, code } = countryData

          if (typeof centerLat === 'number' && typeof centerLng === 'number') {
            // Admin has stored explicit coordinates — use them (highest priority).
            setMapView({
              center: [centerLat, centerLng],
              zoom: typeof mapZoom === 'number' ? mapZoom : staticView.zoom,
            })
            setMapKey(`${normalizedId}-supabase`)
          } else if (!hasStaticMatch && code) {
            // No match was found by URL slug — try the stored ISO country code.
            const codeView = ISO_COUNTRY_CENTERS[code.toLowerCase()]
            if (codeView) {
              setMapView(codeView)
              setMapKey(`${normalizedId}-iso-code`)
            }
          }
        }
      } catch {
        if (!cancelled) setFetchError('Some data could not be loaded.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [normalizedId, rawId])

  const attractionMarkers = attractions.filter(hasCoordinates)
  const heroSrc = heroUrls[heroUrlIdx] ?? null
  const heroObjectPosition = getHeroObjectPosition(normalizedId)

  function handlePlanTrip() {
    navigate(`/ai-planner?destination=${encodeURIComponent(normalizedId)}`)
  }

  async function handlePlanRoute(event) {
    event.preventDefault()
    setRouteError('')
    setRouteResult(null)

    if (!isMapboxConfigured) {
      setRouteError('Add a Mapbox token before planning a route.')
      return
    }
    if (!routeStartId || !routeEndId) {
      setRouteError('Please select both a starting attraction and a destination.')
      return
    }
    if (routeStartId === routeEndId) {
      setRouteError('Please choose two different attractions.')
      return
    }

    const startAttr = attractions.find((a) => a.id === routeStartId)
    const endAttr   = attractions.find((a) => a.id === routeEndId)
    if (!startAttr || !endAttr) {
      setRouteError(ROUTE_CALCULATION_ERROR)
      return
    }

    setIsRoutePlanning(true)
    try {
      const startCoords = await resolveAttractionCoords(startAttr)
      const endCoords   = await resolveAttractionCoords(endAttr)

      const profile = TRANSPORT_MODES[routeMode]
      const coordinates = [
        `${startCoords[0]},${startCoords[1]}`,
        `${endCoords[0]},${endCoords[1]}`,
      ].join(';')
      const params = new URLSearchParams({
        access_token: mapboxConfig.token,
        geometries: 'geojson',
        overview: 'simplified',
      })
      const data = await fetchMapboxJson(
        `https://api.mapbox.com/directions/v5/${profile}/${coordinates}?${params}`,
        ROUTE_CALCULATION_ERROR,
      )
      const route = data.routes?.[0]
      if (!hasRouteGeometry(route)) throw new Error(ROUTE_CALCULATION_ERROR)

      setRouteResult({
        distance:      formatDistance(route.distance),
        estimatedTime: formatDuration(route.duration),
        mode:          routeMode,
        startName:     startAttr.name,
        endName:       endAttr.name,
        route,
      })
    } catch (error) {
      setRouteError(error instanceof Error ? error.message : ROUTE_CALCULATION_ERROR)
    } finally {
      setIsRoutePlanning(false)
    }
  }

  const noRegions = !isLoading && regions.length === 0
  const noAttractions = !isLoading && attractions.length === 0

  const featuredAttractions = [...attractions]
    .sort((a, b) => {
      if (a.hasBestTime !== b.hasBestTime) return a.hasBestTime ? -1 : 1
      return a.name.localeCompare(b.name)
    })
    .slice(0, 6)

  // Resolve the overview text, falling back to a generic sentence when nothing
  // is available so the card is never blank.
  const continent = facts.continent ?? 'this region'
  const overviewText =
    overview ??
    `${countryName} is a destination in ${continent}. Detailed travel information is being added — explore the map below or use the AI Planner to build a custom itinerary.`

  return (
    <section className="page">
      <div className="page-card page-card--wide country-detail">
        <p className="page-eyebrow">Destination</p>
        <div className="page-title-row">
          <h1>{countryName}</h1>
          <FavoriteButton
            type="countries"
            item={{ id: normalizedId, name: countryName, slug: normalizedId }}
          />
        </div>

        {fetchError ? (
          <p className="fetch-error" role="alert">
            {fetchError}
          </p>
        ) : null}

        {heroSrc ? (
          <div className="country-hero">
            <img
              src={heroSrc}
              alt={`${countryName} scenery`}
              className="country-hero__image"
              style={{ objectPosition: heroObjectPosition }}
              onError={handleHeroError}
            />
            <div className="country-hero__overlay" aria-hidden="true">
              <span className="country-hero__name">{countryName}</span>
            </div>
          </div>
        ) : (
          <div className="country-hero country-hero--placeholder" aria-hidden="true">
            <div className="country-hero__overlay" aria-hidden="true">
              <span className="country-hero__name">{countryName}</span>
            </div>
          </div>
        )}

        <section className="country-facts" aria-label={`${countryName} quick facts`}>
          <div className="country-facts__grid">
            {FACT_ITEMS.map(({ key, icon, label, highlight }) => (
              <div
                key={key}
                className={`country-fact${highlight ? ' country-fact--highlight' : ''}`}
              >
                <span className="country-fact__icon" aria-hidden="true">{icon}</span>
                <span className="country-fact__label">{label}</span>
                <span className="country-fact__value">
                  {facts[key] ?? 'Not available'}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="country-overview">
          <h2 className="country-overview__heading">About {countryName}</h2>
          <p className="country-overview__text">{overviewText}</p>
        </section>

        <section className="country-best-time" aria-label={`Best time to visit ${countryName}`}>
          <h2 className="country-best-time__heading">Best Time to Visit</h2>
          {bestTimeDetail ? (
            <div className="country-best-time__content">
              <div className="country-best-time__months-badge">
                <span className="country-best-time__months-icon" aria-hidden="true">📅</span>
                <span className="country-best-time__months-text">{bestTimeDetail.months}</span>
              </div>
              <p className="country-best-time__summary">{bestTimeDetail.summary}</p>
              {bestTimeDetail.avoid ? (
                <div className="country-best-time__row country-best-time__row--avoid">
                  <span className="country-best-time__row-icon" aria-hidden="true">⚠️</span>
                  <div>
                    <span className="country-best-time__row-label">When to avoid</span>
                    <span className="country-best-time__row-text">{bestTimeDetail.avoid}</span>
                  </div>
                </div>
              ) : null}
              {bestTimeDetail.tip ? (
                <div className="country-best-time__row country-best-time__row--tip">
                  <span className="country-best-time__row-icon" aria-hidden="true">💡</span>
                  <div>
                    <span className="country-best-time__row-label">Traveller tip</span>
                    <span className="country-best-time__row-text">{bestTimeDetail.tip}</span>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="empty-state-card">
              <span className="empty-state-card__icon" aria-hidden="true">🗓️</span>
              <p className="empty-state-card__title">
                Best time information is not available yet for this destination.
              </p>
              <p className="empty-state-card__hint">
                Use AI Planner to create a season-aware itinerary.
              </p>
              <button
                type="button"
                className="country-best-time__ai-btn"
                onClick={handlePlanTrip}
              >
                Plan with AI
              </button>
            </div>
          )}
        </section>

        <section className="country-feat-attractions" aria-label={`Featured attractions in ${countryName}`}>
          <h2 className="country-feat-attractions__heading">Featured Attractions</h2>
          {isLoading ? (
            <p className="panel-placeholder">Loading attractions…</p>
          ) : featuredAttractions.length > 0 ? (
            <div className="feat-card-grid">
              {featuredAttractions.map((attraction) => (
                <Link
                  key={attraction.id}
                  className="feat-card"
                  to={`/attraction/${attraction.slug ?? attraction.id}`}
                >
                  <div className="feat-card__img-wrap">
                    {attraction.imageUrl ? (
                      <img
                        src={attraction.imageUrl}
                        alt={attraction.name}
                        className="feat-card__img"
                        onError={(e) => { e.currentTarget.style.display = 'none' }}
                      />
                    ) : null}
                  </div>
                  <div className="feat-card__body">
                    <span className="feat-card__name">{attraction.name}</span>
                    {attraction.region ? (
                      <span className="feat-card__region">{attraction.region}</span>
                    ) : null}
                    {attraction.description ? (
                      <p className="feat-card__desc">{attraction.description}</p>
                    ) : null}
                    <span className="feat-card__cta">Explore →</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state-card">
              <span className="empty-state-card__icon" aria-hidden="true">🏛️</span>
              <p className="empty-state-card__title">
                Featured attractions are not available yet for this destination.
              </p>
              <p className="empty-state-card__hint">
                Use AI Planner to create a custom itinerary.
              </p>
              <button
                type="button"
                className="country-best-time__ai-btn"
                onClick={handlePlanTrip}
              >
                Plan a trip to {countryName}
              </button>
            </div>
          )}
        </section>

        <div className="country-map" aria-label={`${countryName} map`}>
          <MapContainer
            key={mapKey}
            center={mapView.center}
            zoom={mapView.zoom}
            scrollWheelZoom
            className="country-leaflet-map"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />
            {attractionMarkers.map((attraction) => (
              <Marker
                key={attraction.id}
                position={[attraction.latitude, attraction.longitude]}
              >
                <Popup>
                  <div className="map-popup">
                    <strong>{attraction.name}</strong>
                    <span>{attraction.region}</span>
                    <Link to={`/attraction/${attraction.slug ?? attraction.id}`}>
                      Open attraction
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="country-sections">
          <section className="info-panel">
            <h2>Regions / Provinces</h2>
            {isLoading ? (
              <p className="panel-placeholder">Loading regions…</p>
            ) : regions.length > 0 ? (
              <ul className="placeholder-list">
                {regions.map((region) => (
                  <li key={region}>{region}</li>
                ))}
              </ul>
            ) : (
              <div className="empty-state-card">
                <span className="empty-state-card__icon" aria-hidden="true">🗺️</span>
                <p className="empty-state-card__title">
                  Regions are not available yet for this destination.
                </p>
                <p className="empty-state-card__hint">
                  Explore the country map or plan a trip with AI.
                </p>
              </div>
            )}
          </section>

          <section className="info-panel">
            <h2>Tourist Attractions</h2>
            {isLoading ? (
              <p className="panel-placeholder">Loading attractions…</p>
            ) : attractions.length > 0 ? (
              <ul className="placeholder-list attraction-link-list">
                {attractions.map((attraction) => (
                  <li key={attraction.id}>
                    <Link
                      className="attraction-card-link"
                      to={`/attraction/${attraction.slug ?? attraction.id}`}
                    >
                      <span>{attraction.name}</span>
                      {attraction.region ? (
                        <small>{attraction.region}</small>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty-state-card">
                <span className="empty-state-card__icon" aria-hidden="true">✨</span>
                <p className="empty-state-card__title">
                  Attractions are not available yet for this destination.
                </p>
                <p className="empty-state-card__hint">
                  Use AI Planner to create a custom itinerary.
                </p>
              </div>
            )}
          </section>
        </div>

        <section className="country-route-planner">
          <h2 className="country-route-planner__heading">Route Planner</h2>
          {!isLoading && attractions.length < 2 ? (
            <div className="empty-state-card">
              <span className="empty-state-card__icon" aria-hidden="true">🗺️</span>
              <p className="empty-state-card__title">
                Route planning is available after at least two attractions are added for this country.
              </p>
            </div>
          ) : (
            <>
              {!isMapboxConfigured ? (
                <p className="route-warning">
                  Mapbox is not configured yet. Add VITE_MAPBOX_TOKEN to your .env file to enable route planning.
                </p>
              ) : null}
              <form className="route-planner" onSubmit={handlePlanRoute}>
                <label className="route-field">
                  <span>Starting attraction</span>
                  <select
                    value={routeStartId}
                    onChange={(e) => setRouteStartId(e.target.value)}
                    disabled={isRoutePlanning || isLoading}
                  >
                    <option value="">Choose starting attraction…</option>
                    {attractions.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}{a.region ? ` — ${a.region}` : ''}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="route-field">
                  <span>Destination attraction</span>
                  <select
                    value={routeEndId}
                    onChange={(e) => setRouteEndId(e.target.value)}
                    disabled={isRoutePlanning || isLoading}
                  >
                    <option value="">Choose destination…</option>
                    {attractions.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}{a.region ? ` — ${a.region}` : ''}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="route-field">
                  <span>Transport mode</span>
                  <select
                    value={routeMode}
                    onChange={(e) => setRouteMode(e.target.value)}
                    disabled={isRoutePlanning}
                  >
                    {Object.keys(TRANSPORT_MODES).map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <button
                  className="route-planner__button"
                  type="submit"
                  disabled={isRoutePlanning || isLoading}
                >
                  {isRoutePlanning ? 'Planning…' : 'Plan Route'}
                </button>
              </form>
              {routeError ? (
                <p className="route-error" role="alert">{routeError}</p>
              ) : null}
              {routeResult ? (
                <>
                  <div className="route-result" aria-live="polite">
                    <div><span>From</span><strong>{routeResult.startName}</strong></div>
                    <div><span>To</span><strong>{routeResult.endName}</strong></div>
                    <div><span>Distance</span><strong>{routeResult.distance}</strong></div>
                    <div><span>Estimated Time</span><strong>{routeResult.estimatedTime}</strong></div>
                    <div><span>Mode</span><strong>{routeResult.mode}</strong></div>
                  </div>
                  <RouteMap route={routeResult.route} />
                </>
              ) : null}
            </>
          )}
        </section>

        <div className={`country-planner-cta${(noRegions || noAttractions) ? ' country-planner-cta--prominent' : ''}`}>
          <div className="country-planner-cta__inner">
            <div className="country-planner-cta__text">
              <span className="country-planner-cta__label">Plan a trip to {countryName}</span>
              <span className="country-planner-cta__desc">
                Get a personalised day-by-day itinerary powered by AI.
              </span>
            </div>
            <button
              type="button"
              className="country-planner-cta__btn"
              onClick={handlePlanTrip}
            >
              Generate itinerary for {countryName}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
