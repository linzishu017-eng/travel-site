import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import FavoriteButton from '../components/FavoriteButton'
import DestinationFeedback from '../components/DestinationFeedback'
import { ISO_COUNTRY_CENTERS } from '../data/countryCenters'
import { lookupCountry } from '../data/countriesDataset'
import { indonesiaMockData } from '../data/indonesia'
import { fetchCountryBySlug } from '../services/countriesService'
import { fetchRegionsByCountrySlug } from '../services/regionsService'
import { fetchAttractionsByCountry } from '../services/attractionsService'
import {
  getCountryHeroUrls,
  getHeroObjectPosition,
  getCountryContinent,
  COUNTRY_HERO_IMAGES,
} from '../data/countryHeroImages'
import {
  getAttractionCardUrls,
  getAttractionCardObjectPosition,
  getAttractionCardCategory,
} from '../data/attractionImageFallbacks'
import { getCountryFacts } from '../data/countryFacts'
import { getCountryOverview } from '../data/countryOverviews'
import { getCountryBestTime } from '../data/countryBestTime'
import { mapboxConfig, hasMapboxToken } from '../config/mapbox'
import { deduplicateAttractions } from '../utils/attractionDeduplication'
import WeatherOverview from '../components/WeatherOverview'
import CountryCostCard from '../components/CountryCostCard'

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
const COUNTRY_META = {
  indonesia: {
    name: 'Indonesia',
    regions: indonesiaMockData.regions,
  },
}

// ── China Featured Attractions overrides ──────────────────────────────────────
// The Bund is excluded: its image URL has proven unreliable across multiple fix
// attempts. Temple of Heaven is injected as a replacement so the count stays at 6.
// This override is China-only and does not affect any other country.
const CHINA_EXCLUDED_SLUGS = new Set(['the-bund-shanghai', 'the-bund'])
const CHINA_EXCLUDED_NAMES = new Set(['The Bund'])
const CHINA_TEMPLE_OF_HEAVEN = {
  id:          'temple-of-heaven',
  slug:        'temple-of-heaven',
  name:        'Temple of Heaven',
  region:      'Beijing',
  latitude:    39.8821,
  longitude:   116.4066,
  description: 'Imperial complex of sacrificial halls where Ming and Qing emperors prayed for good harvests; a UNESCO World Heritage site.',
  countryId:   null,
  regionId:    null,
  hasBestTime: false,
  imageUrl:    '',
}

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

function getStaticMapView(rawId, normalizedId) {
  const fromCenters =
    ISO_COUNTRY_CENTERS[rawId] ??
    ISO_COUNTRY_CENTERS[normalizedId]

  if (fromCenters) return fromCenters

  const entry = lookupCountry(rawId) ?? lookupCountry(normalizedId)
  if (entry) return { center: entry.center, zoom: entry.zoom }

  return DEFAULT_MAP_VIEW
}

const FACT_ITEMS = [
  { key: 'capital',    icon: '🏛️',  labelKey: 'country.factCapital' },
  { key: 'population', icon: '👥',  labelKey: 'country.factPopulation' },
  { key: 'currency',   icon: '💱',  labelKey: 'country.factCurrency' },
  { key: 'language',   icon: '🗣️',  labelKey: 'country.factLanguage' },
  { key: 'timezone',   icon: '🕐',  labelKey: 'country.factTimezone' },
  { key: 'continent',  icon: '🌍',  labelKey: 'country.factContinent' },
  { key: 'bestTime',   icon: '📅',  labelKey: 'country.factBestTime', highlight: true },
]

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

function RouteBounds({ positions }) {
  const map = useMap()
  useEffect(() => {
    if (positions.length > 1) map.fitBounds(positions, { padding: [24, 24] })
  }, [map, positions])
  return null
}

function NumberedMarker({ position, number, label }) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: '',
        html: `<div class="route-marker-bubble">${number}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -30],
      }),
    [number],
  )
  return (
    <Marker position={position} icon={icon}>
      <Popup>{label}</Popup>
    </Marker>
  )
}

function RouteMap({ route, stopCoords, stopNames }) {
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
        {stopCoords.map((pos, idx) => (
          <NumberedMarker
            key={idx}
            position={pos}
            number={idx + 1}
            label={stopNames[idx] ?? `Stop ${idx + 1}`}
          />
        ))}
      </MapContainer>
    </div>
  )
}

// Category placeholder content — shown when no verified image is available.
// Country hero image is intentionally excluded from the cascade (it would make
// every attraction in the same country look identical).
const PLACEHOLDER_ICONS = {
  beach:   '🏖',
  nature:  '🌿',
  mountain:'⛰',
  desert:  '🏜',
  urban:   '🏙',
  museum:  '🏛',
  historic:'🗺',
  palace:  '🏯',
  castle:  '🏰',
  general: '📍',
}
const PLACEHOLDER_LABELS = {
  beach:   'Beach destination',
  nature:  'Nature attraction',
  mountain:'Mountain',
  desert:  'Desert / Outback',
  urban:   'City attraction',
  museum:  'Museum',
  historic:'Historic landmark',
  palace:  'Palace',
  castle:  'Castle',
  general: 'Attraction',
}

/**
 * A single featured-attraction card with an image fallback cascade.
 *
 * Priority: Supabase URL → Wikimedia entry (if slug has one) → category placeholder.
 * Country hero is NOT used — it causes all attractions in a country to look the same.
 */
const BUND_IMAGE_URL =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Shanghai_skyline_from_the_bund.jpg/1024px-Shanghai_skyline_from_the_bund.jpg'

function FeatCard({ attraction, countryHeroUrl, t }) {
  const urls = useMemo(
    () => getAttractionCardUrls(attraction, countryHeroUrl),
    [attraction, countryHeroUrl],
  )
  const [urlIdx, setUrlIdx] = useState(0)
  const src = urls[urlIdx] ?? null
  const handleErr = useCallback(() => setUrlIdx((i) => i + 1), [])
  const objectPos = getAttractionCardObjectPosition(attraction.slug)
  const category = getAttractionCardCategory(attraction.slug)

  // Force Bund image before falling back to placeholder
  const isBund =
    attraction.name === 'The Bund' ||
    (attraction.slug ?? '').includes('bund') ||
    (attraction.slug ?? '').includes('waitan')
  const resolvedImageUrl = isBund ? BUND_IMAGE_URL : src

  return (
    <Link
      className="feat-card"
      to={`/attraction/${attraction.slug ?? attraction.id}`}
    >
      <div className="feat-card__img-wrap">
        {resolvedImageUrl ? (
          <img
            src={resolvedImageUrl}
            alt={attraction.name}
            className="feat-card__img"
            style={{ objectPosition: objectPos }}
            onError={isBund ? undefined : handleErr}
          />
        ) : (
          <div className={`feat-card__placeholder feat-card__placeholder--${category}`}>
            <span className="feat-card__placeholder-icon" aria-hidden="true">
              {PLACEHOLDER_ICONS[category] ?? '📍'}
            </span>
            <span className="feat-card__placeholder-label">
              {PLACEHOLDER_LABELS[category] ?? 'Attraction'}
            </span>
          </div>
        )}
      </div>
      <div className="feat-card__body">
        <span className="feat-card__name">{attraction.name}</span>
        {attraction.region ? (
          <span className="feat-card__region">{attraction.region}</span>
        ) : null}
        {attraction.description ? (
          <p className="feat-card__desc">{attraction.description}</p>
        ) : null}
        <span className="feat-card__cta">{t('country.explore')}</span>
      </div>
    </Link>
  )
}

export default function Country() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const rawId = decodeURIComponent(id ?? '').toLowerCase()
  const normalizedId = normalizeCountryId(id)

  const meta = COUNTRY_META[normalizedId] ?? null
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

  const [mapView, setMapView] = useState(() => getStaticMapView(rawId, normalizedId))
  const [mapKey, setMapKey] = useState(() => `${normalizedId}-static`)

  const isMapboxConfigured = hasMapboxToken()
  const [routeStops,      setRouteStops]      = useState(['', ''])
  const [routeMode,       setRouteMode]       = useState('Driving')
  const [routeResult,     setRouteResult]     = useState(null)
  const [routeError,      setRouteError]      = useState('')
  const [isRoutePlanning, setIsRoutePlanning] = useState(false)

  // Deduplicated view of attractions — used for all public display surfaces.
  // The raw `attractions` state is kept intact so internal lookups (e.g.
  // handlePlanRoute) can still find any record by ID.
  const dedupedAttractions = useMemo(
    () => deduplicateAttractions(attractions),
    [attractions],
  )

  const handleHeroError = useCallback(() => {
    setHeroUrlIdx((idx) => idx + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    const staticView = getStaticMapView(rawId, normalizedId)
    const hasStaticMatch = staticView !== DEFAULT_MAP_VIEW
    setMapView(staticView)
    setMapKey(`${normalizedId}-static`)

    const entry = lookupCountry(rawId) ?? lookupCountry(normalizedId)
    setCountryName(
      COUNTRY_META[normalizedId]?.name ?? entry?.name ?? formatCountryId(normalizedId),
    )
    setHeroUrls(getCountryHeroUrls(normalizedId))
    setHeroUrlIdx(0)
    setFacts(buildInitialFacts(normalizedId, entry))
    setOverview(getCountryOverview(normalizedId))
    setBestTimeDetail(getCountryBestTime(normalizedId))
    setRouteStops(['', ''])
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

        if (countryData?.name) setCountryName(countryData.name)
        const supabaseImg =
          countryData?.imageUrl && !countryData._fromDataset
            ? countryData.imageUrl
            : null
        setHeroUrls(getCountryHeroUrls(normalizedId, supabaseImg))
        setHeroUrlIdx(0)
        if (regionData.length > 0) setRegions(regionData.map((r) => r.name))
        if (attractionData.length > 0) setAttractions(attractionData)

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
          if (countryData.description) setOverview(countryData.description)
        }

        if (countryData) {
          const { centerLat, centerLng, mapZoom, code } = countryData

          if (typeof centerLat === 'number' && typeof centerLng === 'number') {
            setMapView({
              center: [centerLat, centerLng],
              zoom: typeof mapZoom === 'number' ? mapZoom : staticView.zoom,
            })
            setMapKey(`${normalizedId}-supabase`)
          } else if (!hasStaticMatch && code) {
            const codeView = ISO_COUNTRY_CENTERS[code.toLowerCase()]
            if (codeView) {
              setMapView(codeView)
              setMapKey(`${normalizedId}-iso-code`)
            }
          }
        }
      } catch {
        if (!cancelled) setFetchError(t('country.fetchError'))
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [normalizedId, rawId, t])

  const attractionMarkers = dedupedAttractions.filter(hasCoordinates)
  const heroSrc = heroUrls[heroUrlIdx] ?? null
  const heroObjectPosition = getHeroObjectPosition(normalizedId)

  function handlePlanTrip() {
    navigate(`/ai-planner?destination=${encodeURIComponent(normalizedId)}`)
  }

  const addRouteStop = useCallback(() => {
    setRouteStops((prev) => {
      const next = [...prev]
      next.splice(next.length - 1, 0, '')
      return next
    })
  }, [])

  const removeRouteStop = useCallback((idx) => {
    setRouteStops((prev) =>
      prev.length > 2 ? prev.filter((_, i) => i !== idx) : prev,
    )
  }, [])

  const updateRouteStop = useCallback((idx, value) => {
    setRouteStops((prev) => prev.map((s, i) => (i === idx ? value : s)))
  }, [])

  const moveRouteStopUp = useCallback((idx) => {
    setRouteStops((prev) => {
      if (idx <= 0) return prev
      const next = [...prev]
      ;[next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]
      return next
    })
  }, [])

  const moveRouteStopDown = useCallback((idx) => {
    setRouteStops((prev) => {
      if (idx >= prev.length - 1) return prev
      const next = [...prev]
      ;[next[idx], next[idx + 1]] = [next[idx + 1], next[idx]]
      return next
    })
  }, [])

  const clearRoute = useCallback(() => {
    setRouteStops(['', ''])
    setRouteResult(null)
    setRouteError('')
  }, [])

  async function handlePlanRoute(event) {
    event.preventDefault()
    setRouteError('')
    setRouteResult(null)

    if (!isMapboxConfigured) {
      setRouteError(t('country.routeNoMapbox'))
      return
    }
    if (routeStops.some((id) => !id)) {
      setRouteError(t('country.routeSelectStop'))
      return
    }
    if (new Set(routeStops).size !== routeStops.length) {
      setRouteError(t('country.routeDuplicateStop'))
      return
    }

    const stopAttrs = routeStops.map((id) => dedupedAttractions.find((a) => a.id === id))
    if (stopAttrs.some((a) => !a)) {
      setRouteError(t('country.routeCalcError'))
      return
    }

    setIsRoutePlanning(true)
    try {
      const coordsList = await Promise.all(stopAttrs.map(resolveAttractionCoords))

      const profile = TRANSPORT_MODES[routeMode]
      const coordinates = coordsList.map(([lng, lat]) => `${lng},${lat}`).join(';')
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
        stops:         stopAttrs.map((a) => a.name),
        stopCoords:    coordsList.map(([lng, lat]) => [lat, lng]),
        stopCount:     stopAttrs.length,
        route,
      })
    } catch {
      setRouteError(t('country.routeCalcError'))
    } finally {
      setIsRoutePlanning(false)
    }
  }

  const noRegions = !isLoading && regions.length === 0
  const noAttractions = !isLoading && dedupedAttractions.length === 0
  const hasLimitedData = noRegions && noAttractions

  // Content coverage flags — used for conditional rendering and future feature gating
  const hasBestTime  = Boolean(bestTimeDetail)
  const hasFacts     = Boolean(facts?.continent || facts?.capital || facts?.currency)
  const hasOverview  = Boolean(overview)
  const hasHeroImage = Boolean(COUNTRY_HERO_IMAGES[normalizedId])

  // Primary Wikimedia URL for this country — used as a geographic fallback image
  // for attraction cards that have no Supabase image and no entry in the
  // attractionImageFallbacks dataset (gives context instead of a generic photo).
  const countryHeroFallbackUrl = useMemo(() => {
    const entry = COUNTRY_HERO_IMAGES[normalizedId]
    if (!entry) return null
    return typeof entry === 'string' ? entry : (entry.imageUrl ?? null)
  }, [normalizedId])

  const featuredAttractions = (() => {
    let pool = [...dedupedAttractions]
    if (normalizedId === 'china') {
      pool = pool.filter(
        (a) => !CHINA_EXCLUDED_SLUGS.has(a.slug) && !CHINA_EXCLUDED_NAMES.has(a.name),
      )
      if (!pool.some((a) => a.slug === 'temple-of-heaven')) {
        pool.push(CHINA_TEMPLE_OF_HEAVEN)
      }
    }
    return pool
      .sort((a, b) => {
        if (a.hasBestTime !== b.hasBestTime) return a.hasBestTime ? -1 : 1
        return a.name.localeCompare(b.name)
      })
      .slice(0, 6)
  })()

  const continent = facts.continent ?? 'this region'
  const overviewText =
    overview ??
    t('country.fallbackOverview', { name: countryName, continent })

  return (
    <section className="page">
      <div className="page-card page-card--wide country-detail">
        <p className="page-eyebrow">{t('country.eyebrow')}</p>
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
          <div
            className={`country-hero country-hero--placeholder country-hero--cont-${getCountryContinent(normalizedId)}`}
            aria-hidden="true"
          >
            <div className="country-hero__overlay" aria-hidden="true">
              <span className="country-hero__name">{countryName}</span>
            </div>
          </div>
        )}

        <section className="country-facts" aria-label={`${countryName} quick facts`}>
          <div className="country-facts__grid">
            {FACT_ITEMS.map(({ key, icon, labelKey, highlight }) => (
              <div
                key={key}
                className={`country-fact${highlight ? ' country-fact--highlight' : ''}`}
              >
                <span className="country-fact__icon" aria-hidden="true">{icon}</span>
                <span className="country-fact__label">{t(labelKey)}</span>
                <span className="country-fact__value">
                  {facts[key] ?? t('country.notAvailable')}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="country-overview">
          <h2 className="country-overview__heading">{t('country.aboutHeading', { name: countryName })}</h2>
          <p className="country-overview__text">{overviewText}</p>
        </section>

        <CountryCostCard slug={normalizedId} />

        {hasLimitedData ? (
          <div className="country-limited-notice" role="status">
            <span className="country-limited-notice__icon" aria-hidden="true">🌐</span>
            <div className="country-limited-notice__body">
              <p className="country-limited-notice__text">
                {t('country.limitedDataNotice', { name: countryName })}
              </p>
              <p className="country-limited-notice__hint">
                {t('country.limitedDataHint')}
              </p>
            </div>
            <div className="country-limited-notice__actions">
              <button
                type="button"
                className="country-limited-notice__plan-btn"
                onClick={handlePlanTrip}
              >
                {t('country.planTripTo', { name: countryName })}
              </button>
              <button
                type="button"
                className="country-limited-notice__suggest-btn"
                disabled
                title={t('country.comingSoon')}
              >
                {t('country.suggestData')}
                <span className="country-limited-notice__soon-badge">
                  {t('country.comingSoon')}
                </span>
              </button>
            </div>
          </div>
        ) : null}

        <section className="country-best-time" aria-label={`Best time to visit ${countryName}`}>
          <h2 className="country-best-time__heading">{t('country.bestTimeHeading')}</h2>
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
                    <span className="country-best-time__row-label">{t('country.whenToAvoid')}</span>
                    <span className="country-best-time__row-text">{bestTimeDetail.avoid}</span>
                  </div>
                </div>
              ) : null}
              {bestTimeDetail.tip ? (
                <div className="country-best-time__row country-best-time__row--tip">
                  <span className="country-best-time__row-icon" aria-hidden="true">💡</span>
                  <div>
                    <span className="country-best-time__row-label">{t('country.travellerTip')}</span>
                    <span className="country-best-time__row-text">{bestTimeDetail.tip}</span>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="empty-state-card">
              <span className="empty-state-card__icon" aria-hidden="true">🗓️</span>
              <p className="empty-state-card__title">{t('country.bestTimeEmpty')}</p>
              <p className="empty-state-card__hint">{t('country.bestTimeEmptyHint')}</p>
              <button
                type="button"
                className="country-best-time__ai-btn"
                onClick={handlePlanTrip}
              >
                {t('country.planWithAi')}
              </button>
            </div>
          )}
        </section>

        <WeatherOverview capital={facts.capital ?? countryName} t={t} />

        <section className="country-feat-attractions" aria-label={`Featured attractions in ${countryName}`}>
          <h2 className="country-feat-attractions__heading">{t('country.featAttractionsHeading')}</h2>
          {isLoading ? (
            <p className="panel-placeholder">{t('country.loadingAttractions')}</p>
          ) : featuredAttractions.length > 0 ? (
            <div className="feat-card-grid">
              {featuredAttractions.map((attraction) => (
                <FeatCard
                  key={attraction.id}
                  attraction={attraction}
                  countryHeroUrl={countryHeroFallbackUrl}
                  t={t}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state-card">
              <span className="empty-state-card__icon" aria-hidden="true">🏛️</span>
              <p className="empty-state-card__title">{t('country.featEmpty')}</p>
              <p className="empty-state-card__hint">{t('country.featEmptyHint')}</p>
              <button
                type="button"
                className="country-best-time__ai-btn"
                onClick={handlePlanTrip}
              >
                {t('country.planTripTo', { name: countryName })}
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
                      {t('country.openAttraction')}
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="country-sections">
          <section className="info-panel">
            <h2>{t('country.regionsHeading')}</h2>
            {isLoading ? (
              <p className="panel-placeholder">{t('country.loadingRegions')}</p>
            ) : regions.length > 0 ? (
              <ul className="placeholder-list">
                {regions.map((region) => (
                  <li key={region}>{region}</li>
                ))}
              </ul>
            ) : (
              <div className="empty-state-card">
                <span className="empty-state-card__icon" aria-hidden="true">🗺️</span>
                <p className="empty-state-card__title">{t('country.regionsEmpty')}</p>
                <p className="empty-state-card__hint">{t('country.regionsEmptyHint')}</p>
                <button
                  type="button"
                  className="country-best-time__ai-btn"
                  onClick={handlePlanTrip}
                >
                  {t('country.planTripTo', { name: countryName })}
                </button>
              </div>
            )}
          </section>

          <section className="info-panel">
            <h2>{t('country.touristAttractionsHeading')}</h2>
            {isLoading ? (
              <p className="panel-placeholder">{t('country.loadingAttractions')}</p>
            ) : dedupedAttractions.length > 0 ? (
              <ul className="placeholder-list attraction-link-list">
                {dedupedAttractions.map((attraction) => (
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
                <p className="empty-state-card__title">{t('country.attractionsEmpty')}</p>
                <p className="empty-state-card__hint">{t('country.attractionsEmptyHint')}</p>
                <button
                  type="button"
                  className="country-best-time__ai-btn"
                  onClick={handlePlanTrip}
                >
                  {t('country.planTripTo', { name: countryName })}
                </button>
              </div>
            )}
          </section>
        </div>

        <DestinationFeedback key={normalizedId} countrySlug={normalizedId} />

        <section className="country-route-planner">
          <h2 className="country-route-planner__heading">{t('country.routePlannerHeading')}</h2>
          {!isLoading && attractionMarkers.length < 2 ? (
            <div className="empty-state-card">
              <span className="empty-state-card__icon" aria-hidden="true">🗺️</span>
              <p className="empty-state-card__title">{t('country.routePlannerNeedTwo')}</p>
            </div>
          ) : (
            <>
              {!isMapboxConfigured ? (
                <p className="route-warning">{t('country.routeMapboxMissing')}</p>
              ) : null}
              <form className="route-planner" onSubmit={handlePlanRoute}>
                <div className="route-stops-list">
                  {routeStops.map((stopId, idx) => (
                    <div key={idx} className="route-stop-row">
                      <span className="route-stop-row__num">{idx + 1}</span>
                      <select
                        className="route-field--stop"
                        value={stopId}
                        onChange={(e) => updateRouteStop(idx, e.target.value)}
                        disabled={isRoutePlanning || isLoading}
                      >
                        <option value="">{t('country.routeSelectStop')}</option>
                        {dedupedAttractions.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}{a.region ? ` — ${a.region}` : ''}
                          </option>
                        ))}
                      </select>
                      <div className="route-stop-controls">
                        <button
                          type="button"
                          className="route-stop-btn"
                          onClick={() => moveRouteStopUp(idx)}
                          disabled={idx === 0 || isRoutePlanning}
                          aria-label="Move stop up"
                        >▲</button>
                        <button
                          type="button"
                          className="route-stop-btn"
                          onClick={() => moveRouteStopDown(idx)}
                          disabled={idx === routeStops.length - 1 || isRoutePlanning}
                          aria-label="Move stop down"
                        >▼</button>
                        {routeStops.length > 2 ? (
                          <button
                            type="button"
                            className="route-stop-btn route-stop-btn--remove"
                            onClick={() => removeRouteStop(idx)}
                            disabled={isRoutePlanning}
                            aria-label="Remove stop"
                          >✕</button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="route-add-stop-row">
                  <button
                    type="button"
                    className="route-add-stop-btn"
                    onClick={addRouteStop}
                    disabled={isRoutePlanning || routeStops.length >= 8}
                  >
                    + {t('country.routeAddStop')}
                  </button>
                  <button
                    type="button"
                    className="route-clear-btn"
                    onClick={clearRoute}
                    disabled={isRoutePlanning}
                  >
                    {t('country.routeClear')}
                  </button>
                </div>
                <label className="route-field">
                  <span>{t('country.routeModeLabel')}</span>
                  <select
                    value={routeMode}
                    onChange={(e) => setRouteMode(e.target.value)}
                    disabled={isRoutePlanning}
                  >
                    {Object.keys(TRANSPORT_MODES).map((m) => (
                      <option key={m} value={m}>{t(`country.transport${m}`)}</option>
                    ))}
                  </select>
                </label>
                <button
                  className="route-planner__button"
                  type="submit"
                  disabled={isRoutePlanning || isLoading}
                >
                  {isRoutePlanning ? t('country.routePlanning') : t('country.routePlan')}
                </button>
              </form>
              {routeError ? (
                <p className="route-error" role="alert">{routeError}</p>
              ) : null}
              {routeResult ? (
                <>
                  <div className="route-result" aria-live="polite">
                    <div className="route-result__stops-list">
                      {routeResult.stops.map((name, idx) => (
                        <div key={idx} className="route-result__stop">
                          <span className="route-result__stop-num">{idx + 1}</span>
                          <span className="route-result__stop-name">{name}</span>
                        </div>
                      ))}
                    </div>
                    <div className="route-result__stats">
                      <div><span>{t('country.routeStops')}</span><strong>{routeResult.stopCount}</strong></div>
                      <div><span>{t('country.routeDistance')}</span><strong>{routeResult.distance}</strong></div>
                      <div><span>{t('country.routeTime')}</span><strong>{routeResult.estimatedTime}</strong></div>
                      <div><span>{t('country.routeMode')}</span><strong>{t(`country.transport${routeResult.mode}`)}</strong></div>
                    </div>
                  </div>
                  <RouteMap
                    route={routeResult.route}
                    stopCoords={routeResult.stopCoords}
                    stopNames={routeResult.stops}
                  />
                </>
              ) : null}
            </>
          )}
        </section>

        <div className={`country-planner-cta${(noRegions || noAttractions) ? ' country-planner-cta--prominent' : ''}`}>
          <div className="country-planner-cta__inner">
            <div className="country-planner-cta__text">
              <span className="country-planner-cta__label">{t('country.ctaLabel', { name: countryName })}</span>
              <span className="country-planner-cta__desc">{t('country.ctaDesc')}</span>
            </div>
            <button
              type="button"
              className="country-planner-cta__btn"
              onClick={handlePlanTrip}
            >
              {t('country.ctaBtn', { name: countryName })}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
