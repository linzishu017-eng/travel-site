import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import GlobeGL from 'react-globe.gl'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

// LABELRANK thresholds per zoom tier.
// Tier 0 (far)   → LABELRANK ≤ 2  → ~36 major countries
// Tier 1 (mid)   → LABELRANK ≤ 3  → ~94 countries
// Tier 2 (close) → LABELRANK ≤ 5  → ~151 countries
const ZOOM_LABEL_THRESHOLDS = [2, 3, 5]

// Camera-distance breakpoints (globe radius = 100; minDistance=200, maxDistance=520).
const ZOOM_TIER_BREAKS = [400, 310] // [far→mid, mid→close]

// Polygon fill / stroke colors
const LAND_FILL   = 'rgba(96, 148, 84, 0.90)'    // deep terrain green (satellite-like)
const LAND_HOVER  = 'rgba(250, 204, 52, 0.97)'   // warm gold on hover
const LAND_SIDE   = 'rgba(62, 108, 58, 0.14)'    // dark terrain edge
const LAND_STROKE = 'rgba(200, 235, 210, 0.14)'  // soft green-white country border

// Compute unsigned planar area of a GeoJSON ring (Shoelace formula).
// Used to pick the largest polygon for MultiPolygon countries.
function ringArea(ring) {
  let area = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1])
  }
  return Math.abs(area / 2)
}

// Simple centroid of a ring = average of vertex positions.
function ringCentroid(ring) {
  let sumLat = 0
  let sumLng = 0
  for (const [x, y] of ring) {
    sumLng += x
    sumLat += y
  }
  return { lat: sumLat / ring.length, lng: sumLng / ring.length }
}

// Return centroid for Polygon or MultiPolygon geometries.
// For MultiPolygon (e.g. France, USA) use the largest polygon so the label
// appears over the mainland rather than in the ocean.
function geometryCentroid(geometry) {
  if (!geometry) return null

  if (geometry.type === 'Polygon') {
    return ringCentroid(geometry.coordinates[0])
  }

  if (geometry.type === 'MultiPolygon') {
    let maxArea = 0
    let bestRing = null
    for (const polygon of geometry.coordinates) {
      const area = ringArea(polygon[0])
      if (area > maxArea) {
        maxArea = area
        bestRing = polygon[0]
      }
    }
    return bestRing ? ringCentroid(bestRing) : null
  }

  return null
}

function getCountryLabel(country) {
  const rank = country.properties?.LABELRANK ?? 99
  const name = country.properties?.NAME

  if (!name || country.properties?.CONTINENT === 'Antarctica') {
    return null
  }

  const centroid = geometryCentroid(country.geometry)
  if (!centroid) return null

  return { lat: centroid.lat, lng: centroid.lng, rank, text: name }
}

function getCountryId(country) {
  const isoCode =
    country.properties?.ISO_A3_EH ||
    country.properties?.ISO_A3 ||
    country.properties?.ADM0_A3
  const name = country.properties?.NAME

  if (isoCode && isoCode !== '-99') {
    return isoCode.toLowerCase()
  }

  return encodeURIComponent((name ?? 'unknown').toLowerCase().replaceAll(' ', '-'))
}

function cameraDistanceToTier(distance) {
  if (distance > ZOOM_TIER_BREAKS[0]) return 0
  if (distance > ZOOM_TIER_BREAKS[1]) return 1
  return 2
}

function labelSizeForRank(rank) {
  if (rank <= 2) return 0.68
  if (rank <= 3) return 0.52
  if (rank <= 4) return 0.42
  return 0.36
}

export default function Globe() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const globeRef = useRef()
  const stageRef = useRef()
  const [countries, setCountries] = useState([])
  const [stageSize, setStageSize] = useState({ width: 640, height: 460 })
  // 0 = far (fewest labels), 1 = mid, 2 = close (most labels)
  const [zoomTier, setZoomTier] = useState(0)
  const [hoveredCountry, setHoveredCountry] = useState(null)

  // All labels, pre-filtered (no Antarctica, no missing geometry).
  const allLabels = useMemo(
    () => countries.map(getCountryLabel).filter(Boolean),
    [countries],
  )

  // Visible labels depend on zoom tier.
  const countryLabels = useMemo(() => {
    const threshold = ZOOM_LABEL_THRESHOLDS[zoomTier]
    return allLabels.filter((l) => l.rank <= threshold)
  }, [allLabels, zoomTier])

  // Load GeoJSON.
  useEffect(() => {
    const controller = new AbortController()

    async function loadCountries() {
      const response = await fetch('/countries.geojson', {
        signal: controller.signal,
      })
      const data = await response.json()
      setCountries(data.features ?? [])
    }

    loadCountries().catch((error) => {
      if (error.name !== 'AbortError') setCountries([])
    })

    return () => controller.abort()
  }, [])

  // Responsive stage size.
  useEffect(() => {
    if (!stageRef.current) return undefined

    const updateSize = () => {
      const { width } = stageRef.current.getBoundingClientRect()
      setStageSize({
        width,
        height: Math.min(500, Math.max(320, width * 0.72)),
      })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(stageRef.current)
    return () => observer.disconnect()
  }, [])

  // Globe controls: auto-rotate + zoom-tier tracking.
  useEffect(() => {
    const controls = globeRef.current?.controls()
    if (!controls) return undefined

    controls.autoRotate = true
    controls.autoRotateSpeed = 0.4
    controls.enablePan = false
    controls.minDistance = 200
    controls.maxDistance = 520

    function handleChange() {
      const cam = globeRef.current?.camera()
      if (!cam) return
      const distance = cam.position.length()
      const tier = cameraDistanceToTier(distance)
      setZoomTier((prev) => (prev === tier ? prev : tier))
    }

    controls.addEventListener('change', handleChange)
    return () => controls.removeEventListener('change', handleChange)
  }, [])

  const handlePolygonHover = useCallback((country) => {
    setHoveredCountry((prev) => {
      const next = country ?? null
      return prev === next ? prev : next
    })
  }, [])

  const handlePolygonClick = useCallback(
    (country) => navigate(`/country/${getCountryId(country)}`),
    [navigate],
  )

  const polygonCapColor = useCallback(
    (country) => (country === hoveredCountry ? LAND_HOVER : LAND_FILL),
    [hoveredCountry],
  )

  const polygonAltitude = useCallback(
    (country) => (country === hoveredCountry ? 0.030 : 0.018),
    [hoveredCountry],
  )

  return (
    <section className="page">
      <div className="page-card page-card--wide">
        <p className="page-eyebrow">{t('globe.eyebrow')}</p>
        <h1>{t('globe.title')}</h1>
        <p className="page-description">
          {t('globe.description')}
        </p>
        <div
          className={`globe-stage${hoveredCountry ? ' globe-stage--hover' : ''}`}
          ref={stageRef}
        >
          <GlobeGL
            ref={globeRef}
            width={stageSize.width}
            height={stageSize.height}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl="/globe-texture.svg"
            showAtmosphere
            atmosphereColor="#38bdf8"
            atmosphereAltitude={0.22}
            showGraticules={false}
            polygonsData={countries}
            polygonCapColor={polygonCapColor}
            polygonSideColor={() => LAND_SIDE}
            polygonStrokeColor={() => LAND_STROKE}
            polygonAltitude={polygonAltitude}
            polygonCapCurvatureResolution={4}
            polygonsTransitionDuration={200}
            polygonLabel={() => ''}
            onPolygonClick={handlePolygonClick}
            onPolygonHover={handlePolygonHover}
            labelsData={countryLabels}
            labelText="text"
            labelLat="lat"
            labelLng="lng"
            labelColor={() => 'rgba(255, 255, 255, 0.96)'}
            labelAltitude={0.032}
            labelSize={({ rank }) => labelSizeForRank(rank)}
            labelResolution={3}
            labelIncludeDot={false}
            labelLabel={() => ''}
            labelsTransitionDuration={300}
          />
        </div>
        <p className="globe-hint">
          {t('globe.hint')}
        </p>
      </div>
    </section>
  )
}
