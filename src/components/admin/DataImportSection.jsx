import { useEffect, useMemo, useState } from 'react'
import { hasSupabase } from '../../config/supabase'
import { COUNTRIES_DATASET } from '../../data/countriesDataset'
import curatedAttractions, { getCuratedCountrySlugs } from '../../data/curatedAttractions'
import { checkAttractionDuplicate, insertAttraction } from '../../services/attractionsService'
import { upsertCountry } from '../../services/countriesService'
import {
  fetchAttractionsFromOSM,
  getAllImportableCountries,
  getRegionImportableCountries,
  getStaticRegions,
  isLargeCountry,
  isOsmRiskyCountry,
  slugify,
} from '../../services/importService'
import { findOrCreateRegion } from '../../services/regionsService'

// ─── Preview list (Regions / Attractions) ─────────────────────────────────────

function PreviewList({ items, onToggle, onToggleAll }) {
  if (items.length === 0) return null
  const newCount = items.filter((i) => !i.alreadyExists).length
  const selectedCount = items.filter((i) => i.selected && !i.alreadyExists).length
  const allNewSelected = newCount > 0 && selectedCount === newCount

  return (
    <div className="import-preview">
      <div className="import-preview__header">
        <label className="import-check-all">
          <input
            type="checkbox"
            checked={allNewSelected}
            onChange={onToggleAll}
          />
          <span>
            {selectedCount} of {newCount} new item{newCount !== 1 ? 's' : ''} selected
          </span>
        </label>
        <span className="import-preview__total">
          {items.length} found · {items.filter((i) => i.alreadyExists).length} already exist
        </span>
      </div>

      <ul className="import-list">
        {items.map((item) => (
          <li
            key={item.id}
            className={`import-item${item.alreadyExists ? ' import-item--exists' : ''}`}
          >
            <label className="import-item__row">
              <input
                type="checkbox"
                checked={item.selected}
                disabled={item.alreadyExists}
                onChange={() => onToggle(item.id)}
              />
              <div className="import-item__info">
                <span className="import-item__name">{item.name}</span>
                <span className="import-item__slug">{item.slug}</span>
                {(item.latitude != null || item.description) && (
                  <span className="import-item__meta">
                    {item.latitude != null
                      ? `${item.latitude.toFixed(4)}, ${item.longitude.toFixed(4)}`
                      : ''}
                    {item.description
                      ? ` · ${item.description.slice(0, 60)}${item.description.length > 60 ? '…' : ''}`
                      : ''}
                  </span>
                )}
              </div>
              {item.alreadyExists ? (
                <span className="import-badge import-badge--exists">Already exists</span>
              ) : (
                <span className="import-badge import-badge--new">New</span>
              )}
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ─── Countries tab component ──────────────────────────────────────────────────

const ALL_REGIONS = [
  'Africa', 'Asia', 'Europe', 'Americas', 'Oceania', 'Arctic',
]

function CountriesImportTab({ supabaseCountries, onCountryAdded }) {
  // Build a set of slugs that already exist in Supabase for fast lookup.
  const existingSlugs = useMemo(
    () => new Set(supabaseCountries.map((c) => c.slug)),
    [supabaseCountries],
  )

  // Enrich dataset entries with selection state and existing flag.
  const [items, setItems] = useState(() =>
    COUNTRIES_DATASET.map((c) => ({
      ...c,
      isExisting: existingSlugs.has(c.slug),
      selected: false,
    })),
  )

  // Re-sync existing flags when supabaseCountries changes.
  useEffect(() => {
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        isExisting: existingSlugs.has(item.slug),
        // Deselect items that are now existing.
        selected: existingSlugs.has(item.slug) ? false : item.selected,
      })),
    )
  }, [existingSlugs])

  const [filterText, setFilterText] = useState('')
  const [filterRegion, setFilterRegion] = useState('All')
  const [filterStatus, setFilterStatus] = useState('all') // 'all' | 'new' | 'existing'
  const [status, setStatus] = useState('idle') // 'idle' | 'importing' | 'done' | 'error'
  const [statusMessage, setStatusMessage] = useState('')

  // Filtered view of the dataset.
  const filtered = useMemo(() => {
    const q = filterText.toLowerCase().trim()
    return items.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q) && !item.iso3.toLowerCase().includes(q) && !item.slug.includes(q)) return false
      if (filterRegion !== 'All' && item.region !== filterRegion) return false
      if (filterStatus === 'new' && item.isExisting) return false
      if (filterStatus === 'existing' && !item.isExisting) return false
      return true
    })
  }, [items, filterText, filterRegion, filterStatus])

  const newCount = useMemo(() => items.filter((i) => !i.isExisting).length, [items])
  const existingCount = useMemo(() => items.filter((i) => i.isExisting).length, [items])
  const selectedIds = useMemo(() => new Set(items.filter((i) => i.selected).map((i) => i.slug)), [items])
  const selectedCount = selectedIds.size

  function toggleItem(slug) {
    setItems((prev) =>
      prev.map((item) =>
        item.slug === slug && !item.isExisting
          ? { ...item, selected: !item.selected }
          : item,
      ),
    )
  }

  function toggleAll() {
    const newVisible = filtered.filter((i) => !i.isExisting)
    const allSelected = newVisible.every((i) => selectedIds.has(i.slug))
    const visibleSlugs = new Set(newVisible.map((i) => i.slug))
    setItems((prev) =>
      prev.map((item) =>
        visibleSlugs.has(item.slug)
          ? { ...item, selected: !allSelected }
          : item,
      ),
    )
  }

  async function handleImport() {
    const toImport = items.filter((i) => i.selected && !i.isExisting)
    if (toImport.length === 0) return

    setStatus('importing')
    setStatusMessage('')

    const imported = []
    const skipped = []
    const failed = []
    let firstErrorMsg = ''

    for (const item of toImport) {
      // Pass only schema-safe fields (id, name, slug, code).
      // TODO: add image_url here once the column is confirmed in the live schema.
      const { isNew, id, error } = await upsertCountry({
        name: item.name,
        slug: item.slug,
        code: item.iso3,
      })

      if (error) {
        failed.push(item.name)
        if (!firstErrorMsg) firstErrorMsg = error
        console.error('[Import Countries] failed:', item.name, error)
      } else if (!isNew) {
        skipped.push(item.name)
        setItems((prev) =>
          prev.map((p) => (p.slug === item.slug ? { ...p, isExisting: true, selected: false } : p)),
        )
      } else {
        imported.push({ id, name: item.name, slug: item.slug, code: item.iso3 })
        setItems((prev) =>
          prev.map((p) => (p.slug === item.slug ? { ...p, isExisting: true, selected: false } : p)),
        )
        onCountryAdded({ id, name: item.name, slug: item.slug, code: item.iso3 })
      }
    }

    const parts = []
    if (imported.length > 0) parts.push(`Imported: ${imported.length}`)
    if (skipped.length > 0) parts.push(`Reused existing: ${skipped.length}`)
    if (failed.length > 0) {
      const shown = failed.slice(0, 5).join(', ')
      const extra = failed.length > 5 ? ` and ${failed.length - 5} more` : ''
      parts.push(`Failed: ${failed.length} (${shown}${extra})`)
      if (firstErrorMsg) parts.push(`Error: ${firstErrorMsg}`)
    }

    const anySuccess = imported.length > 0 || skipped.length > 0
    setStatus(failed.length > 0 && !anySuccess ? 'error' : 'done')
    setStatusMessage(parts.join(' · '))
  }

  const isImporting = status === 'importing'

  const visibleNewCount = filtered.filter((i) => !i.isExisting).length
  const visibleSelectedCount = filtered.filter((i) => i.selected).length
  const allVisibleNewSelected =
    visibleNewCount > 0 && filtered.filter((i) => !i.isExisting).every((i) => selectedIds.has(i.slug))

  return (
    <div>
      {/* Summary */}
      <p className="import-note">
        Dataset contains <strong>{COUNTRIES_DATASET.length}</strong> countries and territories.{' '}
        <strong>{existingCount}</strong> already in Supabase · <strong>{newCount}</strong> new.
      </p>

      {/* Filters */}
      <div className="admin-form-row" style={{ gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
        <label className="admin-field" style={{ flex: '2 1 180px' }}>
          <span className="admin-field__label">Search</span>
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Name, ISO code…"
            disabled={isImporting}
          />
        </label>

        <label className="admin-field" style={{ flex: '1 1 130px' }}>
          <span className="admin-field__label">Region</span>
          <select
            value={filterRegion}
            onChange={(e) => setFilterRegion(e.target.value)}
            disabled={isImporting}
          >
            <option>All</option>
            {ALL_REGIONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>

        <label className="admin-field" style={{ flex: '1 1 130px' }}>
          <span className="admin-field__label">Status</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            disabled={isImporting}
          >
            <option value="all">All</option>
            <option value="new">New only</option>
            <option value="existing">Existing only</option>
          </select>
        </label>
      </div>

      {/* List header */}
      <div className="import-preview__header">
        <label className="import-check-all">
          <input
            type="checkbox"
            checked={allVisibleNewSelected}
            onChange={toggleAll}
            disabled={isImporting || visibleNewCount === 0}
          />
          <span>
            {visibleSelectedCount > 0
              ? `${visibleSelectedCount} selected`
              : `Select all new (${visibleNewCount})`}
          </span>
        </label>
        <span className="import-preview__total">
          {filtered.length} shown · {filtered.filter((i) => i.isExisting).length} exist
        </span>
      </div>

      {/* Country list */}
      <ul className="import-list">
        {filtered.map((item) => (
          <li
            key={item.slug}
            className={`import-item${item.isExisting ? ' import-item--exists' : ''}`}
          >
            <label className="import-item__row">
              <input
                type="checkbox"
                checked={item.selected}
                disabled={item.isExisting || isImporting}
                onChange={() => toggleItem(item.slug)}
              />
              <div className="import-item__info">
                <span className="import-item__name">{item.name}</span>
                <span className="import-item__slug">
                  {item.slug} · {item.iso3} · {item.region}
                </span>
              </div>
              {item.isExisting ? (
                <span className="import-badge import-badge--exists">Existing</span>
              ) : (
                <span className="import-badge import-badge--new">New</span>
              )}
            </label>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="import-item">
            <span className="import-item__name" style={{ opacity: 0.5 }}>No countries match your filters.</span>
          </li>
        )}
      </ul>

      {/* Status messages */}
      {(status === 'done' || status === 'error') && statusMessage && (
        <p
          className={status === 'done' ? 'admin-form__success' : 'admin-form__error'}
          role="alert"
        >
          {statusMessage}
        </p>
      )}

      {/* Import button */}
      {selectedCount > 0 && (
        <div className="import-actions">
          <button
            type="button"
            className="admin-btn"
            onClick={handleImport}
            disabled={isImporting}
          >
            {isImporting
              ? 'Importing…'
              : `Import ${selectedCount} countr${selectedCount !== 1 ? 'ies' : 'y'}`}
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
// Props:
//   supabaseCountries  – countries already in Supabase (from Admin state)
//   regions            – regions already in Supabase (for duplicate detection)
//   attractions        – attractions already in Supabase (for duplicate detection)
//   onCountryAdded     – called with the new country object when auto-created
//   onRegionsAdded     – called with array of newly saved region objects
//   onAttractionsAdded – called with array of newly saved attraction objects

export default function DataImportSection({
  supabaseCountries,
  regions,
  attractions,
  onCountryAdded,
  onRegionsAdded,
  onAttractionsAdded,
}) {
  const [activeTab, setActiveTab] = useState('countries')
  const [attractionSource, setAttractionSource] = useState('curated') // 'curated' | 'osm'

  // ── Countries tab state is managed inside CountriesImportTab.
  // ── Regions / Attractions tabs state below:

  // Curated country list — only the 14 countries present in the curated dataset.
  const curatedDropdownCountries = useMemo(() => {
    const curatedSlugs = new Set(getCuratedCountrySlugs())
    return COUNTRIES_DATASET
      .filter((c) => curatedSlugs.has(c.slug))
      .map((c) => ({ name: c.name, slug: c.slug, code: c.iso3, iso2: c.iso2, iso3: c.iso3 }))
  }, [])

  // Built-in country list, filtered per tab + source
  const dropdownCountries =
    activeTab === 'regions'
      ? getRegionImportableCountries()
      : attractionSource === 'curated'
        ? curatedDropdownCountries
        : getAllImportableCountries()

  const [selectedSlug, setSelectedSlug] = useState(
    () => getRegionImportableCountries()[0]?.slug ?? '',
  )
  // ID of Supabase region to assign imported attractions to
  const [regionId, setRegionId] = useState('')
  // Free-text region/area name used to narrow the OSM Overpass search
  const [searchRegion, setSearchRegion] = useState('')

  // 'idle' | 'loading' | 'info' | 'preview' | 'importing' | 'done' | 'error'
  const [status, setStatus] = useState('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const [preview, setPreview] = useState([])

  // Derived: the selected importable country object (has .bbox, .iso2, .iso3…)
  const selectedCountry = dropdownCountries.find((c) => c.slug === selectedSlug) ?? null

  // Derived: the matching Supabase record (may be undefined if not yet in DB)
  const existingSupabaseCountry = supabaseCountries.find(
    (c) => c.slug === selectedSlug,
  )
  const supabaseCountryId = existingSupabaseCountry?.id ?? null

  // Regions that belong to the selected country (for the assign dropdown)
  const countryRegions = supabaseCountryId
    ? regions.filter((r) => r.countryId === supabaseCountryId)
    : []

  // Set of slugs already in Supabase — used to badge existing countries in the dropdown.
  const existingCountrySlugSet = useMemo(
    () => new Set(supabaseCountries.map((c) => c.slug)),
    [supabaseCountries],
  )

  // When tab changes, keep selection valid and reset all state
  useEffect(() => {
    if (activeTab === 'countries') return // Countries tab manages its own state

    const available =
      activeTab === 'regions'
        ? getRegionImportableCountries()
        : attractionSource === 'curated'
          ? curatedDropdownCountries
          : getAllImportableCountries()

    if (!available.find((c) => c.slug === selectedSlug)) {
      setSelectedSlug(available[0]?.slug ?? '')
    }

    setPreview([])
    setStatus('idle')
    setStatusMessage('')
    setRegionId('')
    setSearchRegion('')
  }, [activeTab]) // eslint-disable-line react-hooks/exhaustive-deps

  // When attraction source changes, reset preview and update country selection
  useEffect(() => {
    if (activeTab !== 'attractions') return
    setPreview([])
    setStatus('idle')
    setStatusMessage('')
    setRegionId('')
    setSearchRegion('')
    const available = attractionSource === 'curated'
      ? curatedDropdownCountries
      : getAllImportableCountries()
    if (!available.find((c) => c.slug === selectedSlug)) {
      setSelectedSlug(available[0]?.slug ?? '')
    }
  }, [attractionSource]) // eslint-disable-line react-hooks/exhaustive-deps

  // When country changes, reset preview and region state
  useEffect(() => {
    if (activeTab === 'countries') return
    setPreview([])
    setStatus('idle')
    setStatusMessage('')
    setRegionId('')
    setSearchRegion('')
  }, [selectedSlug, activeTab])

  // ── Fetch preview ──────────────────────────────────────────────────────────

  async function handleFetch() {
    if (!selectedCountry) return
    setStatus('loading')
    setStatusMessage('')
    setPreview([])

    // Curated source: load from local dataset — no network call needed.
    if (activeTab === 'attractions' && attractionSource === 'curated') {
      const allAttrSlugs = new Set(attractions.map((a) => a.slug))
      const countryAttractions = curatedAttractions.filter((a) => a.countrySlug === selectedSlug)

      if (countryAttractions.length === 0) {
        setStatus('info')
        setStatusMessage(`No curated attractions found for ${selectedCountry.name}.`)
        return
      }

      setPreview(
        countryAttractions.map((item) => {
          const alreadyExists = allAttrSlugs.has(item.slug)
          return {
            ...item,
            id: crypto.randomUUID(),
            alreadyExists,
            selected: !alreadyExists,
          }
        }),
      )
      setStatus('preview')
      return
    }

    // Existing slugs for this country (empty if country not in Supabase yet)
    const existingRegionSlugs = new Set(
      supabaseCountryId
        ? regions.filter((r) => r.countryId === supabaseCountryId).map((r) => r.slug)
        : [],
    )
    const existingAttractionSlugs = new Set(
      supabaseCountryId
        ? attractions.filter((a) => a.countryId === supabaseCountryId).map((a) => a.slug)
        : [],
    )

    try {
      if (activeTab === 'regions') {
        const names = getStaticRegions(selectedCountry.name)

        if (!names) {
          setStatus('info')
          setStatusMessage(
            `Region dataset not available for ${selectedCountry.name} yet. ` +
            `Add regions manually in the Regions section.`,
          )
          return
        }

        setPreview(
          names.map((name) => {
            const slug = slugify(name)
            const alreadyExists = existingRegionSlugs.has(slug)
            return {
              id: crypto.randomUUID(),
              name,
              slug,
              alreadyExists,
              selected: !alreadyExists,
            }
          }),
        )
        setStatus('preview')
      } else {
        const items = await fetchAttractionsFromOSM(selectedCountry, searchRegion)

        if (items.length === 0) {
          setStatus('error')
          setStatusMessage(
            searchRegion
              ? `No attractions found for "${searchRegion}" in OpenStreetMap. ` +
                `Try a different region name or clear the region field to search the whole country.`
              : `No attractions found for ${selectedCountry.name} in OpenStreetMap. ` +
                `Try entering a region name above, or add attractions manually.`,
          )
          return
        }

        setPreview(
          items.map((item) => {
            const alreadyExists = existingAttractionSlugs.has(item.slug)
            return {
              ...item,
              id: crypto.randomUUID(),
              alreadyExists,
              selected: !alreadyExists,
            }
          }),
        )
        setStatus('preview')
      }
    } catch (err) {
      console.error('[OSM fetch]', err)
      setStatus('error')
      // err.message already contains actionable guidance from importService;
      // fall back to a generic OSM message if it's empty.
      setStatusMessage(
        err.message ||
          'OpenStreetMap import failed. Please try Curated Dataset or a smaller region.',
      )
    }
  }

  // ── Toggle selection ───────────────────────────────────────────────────────

  function toggleItem(id) {
    setPreview((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p)),
    )
  }

  function toggleAll() {
    const newItems = preview.filter((p) => !p.alreadyExists)
    const allSelected = newItems.every((p) => p.selected)
    setPreview((prev) =>
      prev.map((p) => (p.alreadyExists ? p : { ...p, selected: !allSelected })),
    )
  }

  // ── Save selected (Regions / Attractions) ──────────────────────────────────

  async function handleImport() {
    const toImport = preview.filter((p) => p.selected && !p.alreadyExists)
    if (toImport.length === 0 || !selectedCountry) return

    setStatus('importing')
    setStatusMessage('')

    // Auto-create or reuse the country in Supabase.
    let countryId = supabaseCountryId
    if (!countryId) {
      const { isNew, id, error } = await upsertCountry({
        name: selectedCountry.name,
        slug: selectedCountry.slug,
        code: selectedCountry.code,
      })
      if (error) {
        setStatus('error')
        setStatusMessage(`Could not create country "${selectedCountry.name}" in Supabase: ${error}`)
        return
      }
      countryId = id
      if (isNew) {
        onCountryAdded({ id, name: selectedCountry.name, slug: selectedCountry.slug, code: selectedCountry.code })
      }
    }

    const errors = []            // names of items that failed with a real error
    const errorMessages = []     // corresponding Supabase error messages
    const imported = []
    const skipped = []           // attractions already in DB (idempotent skip)
    const newlyCreatedRegions = []
    const regionTracker = {}     // rId → 'new'|'existing' — prevents double-counting
    let regionsCreated = 0
    let regionsReused = 0
    let linkedToGeneral = 0

    // ── Inner helper: resolve a region name to an id, track counters. ──────────
    // Pass null / '' for rawRegionName to trigger the "General" fallback.
    // Returns { regionId, effectiveName, isGeneralFallback }.
    async function resolveRegion(rawRegionName) {
      const isGeneralFallback = !rawRegionName?.trim()
      const effectiveName = rawRegionName?.trim() || 'General'

      const { id: rId, isNew: rIsNew, error: rErr } = await findOrCreateRegion(countryId, effectiveName)

      if (rErr) {
        console.warn('[Import] region find-or-create failed:', effectiveName, rErr)
        return { regionId: null, effectiveName, isGeneralFallback }
      }

      // Count each distinct region only once per import run.
      if (!regionTracker[rId]) {
        regionTracker[rId] = rIsNew ? 'new' : 'existing'
        if (rIsNew) {
          regionsCreated++
          newlyCreatedRegions.push({
            id: rId,
            name: effectiveName,
            slug: slugify(effectiveName),
            countryId,
            countryName: selectedCountry.name,
          })
        } else {
          regionsReused++
        }
      }

      return { regionId: rId, effectiveName, isGeneralFallback }
    }

    if (activeTab === 'regions') {
      for (const item of toImport) {
        const { id: newId, isNew: rIsNew, error: rErr } = await findOrCreateRegion(countryId, item.name)
        if (rErr) {
          errors.push(item.name)
        } else if (!rIsNew) {
          skipped.push(item.name)
        } else {
          imported.push({
            id: newId,
            name: item.name,
            slug: item.slug,
            countryId,
            countryName: selectedCountry.name,
          })
        }
      }

    } else if (attractionSource === 'curated') {
      for (const item of toImport) {
        // 1. DB-level duplicate check — slug is globally unique in the schema.
        const { exists, error: checkErr } = await checkAttractionDuplicate(item.slug)
        if (checkErr) {
          errors.push(item.name)
          errorMessages.push(checkErr)
          console.error('[Import] attraction check failed:', item.name, checkErr)
          continue
        }
        if (exists) {
          skipped.push(item.name)
          continue
        }

        // 2. Resolve region — always resolves (uses "General" when regionName is absent).
        const { regionId: resolvedRegionId, effectiveName: resolvedRegionName, isGeneralFallback } =
          await resolveRegion(item.regionName)

        // 3. Insert the attraction.
        const newItem = {
          id: crypto.randomUUID(),
          name: item.name,
          slug: item.slug,
          countryId,
          regionId: resolvedRegionId,
          region: resolvedRegionName,
          latitude: item.latitude,
          longitude: item.longitude,
          description: item.description ?? '',
          imageUrl: null,
          hasBestTime: false,
        }
        const err = await insertAttraction(newItem)
        if (err) {
          errors.push(item.name)
          errorMessages.push(err)
          console.error('[Import] attraction insert failed:', item.name, err)
        } else {
          imported.push(newItem)
          if (isGeneralFallback) linkedToGeneral++
        }
      }

    } else {
      // OSM: resolve the batch region once before the loop.
      // If the user left the dropdown empty, fall back to "General".
      let batchRegionId = null
      let batchRegionName = ''
      let batchIsGeneralFallback = false

      if (regionId) {
        batchRegionId = regionId
        batchRegionName = countryRegions.find((r) => r.id === regionId)?.name ?? ''
      } else {
        const { regionId: genId, effectiveName: genName, isGeneralFallback } =
          await resolveRegion(null) // null → General fallback
        batchRegionId = genId
        batchRegionName = genName
        batchIsGeneralFallback = isGeneralFallback
      }

      for (const item of toImport) {
        // DB-level duplicate check.
        const { exists, error: checkErr } = await checkAttractionDuplicate(item.slug)
        if (checkErr) {
          errors.push(item.name)
          errorMessages.push(checkErr)
          console.error('[Import] attraction check failed:', item.name, checkErr)
          continue
        }
        if (exists) {
          skipped.push(item.name)
          continue
        }

        const newItem = {
          id: crypto.randomUUID(),
          name: item.name,
          slug: item.slug,
          countryId,
          regionId: batchRegionId,
          region: batchRegionName,
          latitude: item.latitude,
          longitude: item.longitude,
          description: item.description,
          imageUrl: item.imageUrl,
          hasBestTime: false,
        }
        const err = await insertAttraction(newItem)
        if (err) {
          errors.push(item.name)
          errorMessages.push(err)
          console.error('[Import] attraction insert failed:', item.name, err)
        } else {
          imported.push(newItem)
          if (batchIsGeneralFallback) linkedToGeneral++
        }
      }
    }

    // ── Notify parent ─────────────────────────────────────────────────────────
    if (activeTab === 'regions') {
      if (imported.length > 0) onRegionsAdded(imported)
    } else {
      if (newlyCreatedRegions.length > 0) onRegionsAdded(newlyCreatedRegions)
      if (imported.length > 0) onAttractionsAdded(imported)
    }

    // ── Build result message ──────────────────────────────────────────────────

    if (activeTab === 'regions') {
      const parts = []
      if (imported.length > 0) parts.push(`Imported: ${imported.length}`)
      if (skipped.length > 0)  parts.push(`Skipped existing: ${skipped.length}`)
      if (errors.length > 0)   parts.push(`Failed: ${errors.length}`)

      const anySuccess = imported.length > 0 || skipped.length > 0
      setStatus(errors.length > 0 && !anySuccess ? 'error' : 'done')
      setStatusMessage(parts.join(' · ') || 'Nothing imported.')
      if (errors.length === 0) setPreview([])
    } else {
      // Attractions (curated + OSM): detailed breakdown.
      const parts = []
      if (imported.length > 0)    parts.push(`Imported: ${imported.length}`)
      if (skipped.length > 0)     parts.push(`Skipped existing: ${skipped.length}`)
      if (regionsCreated > 0)     parts.push(`Regions created: ${regionsCreated}`)
      if (regionsReused > 0)      parts.push(`Regions reused: ${regionsReused}`)
      if (linkedToGeneral > 0)    parts.push(`Linked to General region: ${linkedToGeneral}`)
      if (errors.length > 0) {
        const shown = errors.slice(0, 3).join(', ')
        const extra = errors.length > 3 ? ` + ${errors.length - 3} more` : ''
        parts.push(`Failed: ${shown}${extra}`)
        if (errorMessages[0]) parts.push(`(${errorMessages[0]})`)
      }
      if (attractionSource === 'osm') parts.push('Source: OpenStreetMap / Overpass')

      const anySuccess = imported.length > 0 || skipped.length > 0
      setStatus(errors.length > 0 && !anySuccess ? 'error' : 'done')
      setStatusMessage(parts.join(' · ') || 'Nothing imported.')
      if (errors.length === 0) setPreview([])
    }
  }

  // ── Derived flags ──────────────────────────────────────────────────────────

  const selectedCount = preview.filter((p) => p.selected && !p.alreadyExists).length
  const isLoading = status === 'loading'
  const isImporting = status === 'importing'
  const showPreview =
    preview.length > 0 &&
    (status === 'preview' || status === 'importing' || status === 'done' || status === 'error')

  // Hint for OSM-risky countries (large bbox or known problematic) when no region is set.
  // Also shown in error state so the suggestion is visible after a failed fetch.
  const showLargeCountryHint =
    activeTab === 'attractions' &&
    attractionSource === 'osm' &&
    selectedCountry &&
    isOsmRiskyCountry(selectedCountry) &&
    !searchRegion &&
    (status === 'idle' || status === 'info' || status === 'error')

  if (!hasSupabase()) {
    return (
      <div className="admin-section">
        <div className="admin-section-head">
          <h2 className="admin-section-head__title">Data Import</h2>
        </div>
        <p className="admin-empty">
          Data import requires a Supabase connection. Add your Supabase credentials
          to <code>.env</code> to enable this feature.
        </p>
      </div>
    )
  }

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <h2 className="admin-section-head__title">Data Import</h2>
      </div>

      {/* Tabs */}
      <div className="import-tabs" role="tablist">
        {[
          { id: 'countries',   label: 'Import Countries' },
          { id: 'regions',     label: 'Import Regions' },
          { id: 'attractions', label: 'Import Attractions' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`import-tab${activeTab === tab.id ? ' import-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Countries tab */}
      {activeTab === 'countries' && (
        <div className="import-form">
          <CountriesImportTab
            supabaseCountries={supabaseCountries}
            onCountryAdded={onCountryAdded}
          />
        </div>
      )}

      {/* Regions / Attractions tabs */}
      {activeTab !== 'countries' && (
        <>
          {/* Form */}
          <div className="import-form">
            {/* Attractions source selector */}
            {activeTab === 'attractions' && (
              <div className="import-source-toggle">
                <span className="admin-field__label">Source</span>
                <div className="import-source-toggle__buttons">
                  <button
                    type="button"
                    className={`import-source-btn${attractionSource === 'curated' ? ' import-source-btn--active' : ''}`}
                    onClick={() => setAttractionSource('curated')}
                    disabled={isLoading || isImporting}
                  >
                    Curated Dataset
                  </button>
                  <button
                    type="button"
                    className={`import-source-btn${attractionSource === 'osm' ? ' import-source-btn--active' : ''}`}
                    onClick={() => setAttractionSource('osm')}
                    disabled={isLoading || isImporting}
                  >
                    OpenStreetMap / Overpass
                  </button>
                </div>
              </div>
            )}

            <div className="admin-form-row">
              <label className="admin-field">
                <span className="admin-field__label">
                  Country
                  {existingSupabaseCountry && (
                    <span className="import-badge import-badge--exists" style={{ marginLeft: '0.5rem' }}>
                      Existing
                    </span>
                  )}
                </span>
                <select
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  disabled={isLoading || isImporting}
                >
                  {dropdownCountries.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}{existingCountrySlugSet.has(c.slug) ? ' (existing)' : ''}
                    </option>
                  ))}
                </select>
              </label>

              {/* OSM: search-region text input */}
              {activeTab === 'attractions' && attractionSource === 'osm' && (
                <label className="admin-field">
                  <span className="admin-field__label">Search within region (optional)</span>
                  <input
                    type="text"
                    value={searchRegion}
                    onChange={(e) => {
                      setSearchRegion(e.target.value)
                      if (regionId) setRegionId('')
                    }}
                    placeholder={
                      isLargeCountry(selectedCountry)
                        ? 'Recommended — e.g. New South Wales, California'
                        : 'e.g. Bali, Tokyo, Tuscany'
                    }
                    disabled={isLoading || isImporting}
                  />
                </label>
              )}
            </div>

            {/* OSM: assign-to-region dropdown */}
            {activeTab === 'attractions' && attractionSource === 'osm' && countryRegions.length > 0 && (
              <label className="admin-field">
                <span className="admin-field__label">Assign to region (optional)</span>
                <select
                  value={regionId}
                  onChange={(e) => {
                    const newId = e.target.value
                    setRegionId(newId)
                    const r = countryRegions.find((r) => r.id === newId)
                    setSearchRegion(r?.name ?? '')
                  }}
                  disabled={isLoading || isImporting}
                >
                  <option value="">— None —</option>
                  {countryRegions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* Country auto-create notice */}
            {selectedCountry && !existingSupabaseCountry && (
              <p className="import-note import-note--warn">
                <strong>{selectedCountry.name}</strong> is not in your Supabase database yet.
                It will be created automatically when you save.
              </p>
            )}

            {/* Large-country hint */}
            {showLargeCountryHint && (
              <p className="import-note import-note--warn">
                <strong>{selectedCountry.name}</strong> is a large country — OpenStreetMap
                may be slow, time out, or return scattered results.{' '}
                <strong>Curated Dataset</strong> is recommended for reliable results.
                If you prefer OSM, enter a specific region name above to narrow the search.
              </p>
            )}

            {activeTab === 'regions' && (
              <p className="import-note">
                Regions are loaded from a built-in dataset covering{' '}
                {getRegionImportableCountries().length} countries.
              </p>
            )}
            {activeTab === 'attractions' && attractionSource === 'curated' && (
              <p className="import-note">
                Curated dataset: hand-picked top attractions for{' '}
                {curatedDropdownCountries.length} countries. Instantly available — no API call
                required. Regions are created automatically during import.
              </p>
            )}
            {activeTab === 'attractions' && attractionSource === 'osm' && (
              <p className="import-note">
                Attractions are fetched from{' '}
                <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">
                  OpenStreetMap
                </a>{' '}
                (Overpass API — no API key required). Results may take up to 45 seconds.
              </p>
            )}

            <button
              type="button"
              className="admin-btn"
              onClick={handleFetch}
              disabled={!selectedCountry || isLoading || isImporting}
            >
              {isLoading
                ? activeTab === 'attractions' && attractionSource === 'osm'
                  ? 'Fetching from OpenStreetMap…'
                  : 'Loading…'
                : activeTab === 'regions'
                  ? 'Load Regions'
                  : attractionSource === 'curated'
                    ? 'Load Curated Attractions'
                    : searchRegion
                      ? `Fetch Attractions in ${searchRegion}`
                      : 'Fetch Attractions'}
            </button>
          </div>

          {/* Info messages */}
          {status === 'info' && statusMessage && (
            <p className="import-note import-note--info">{statusMessage}</p>
          )}

          {/* Success / error messages */}
          {(status === 'error' || status === 'done') && statusMessage && (
            <p
              className={status === 'done' ? 'admin-form__success' : 'admin-form__error'}
              role="alert"
            >
              {statusMessage}
            </p>
          )}

          {/* Preview */}
          {showPreview && (
            <PreviewList items={preview} onToggle={toggleItem} onToggleAll={toggleAll} />
          )}

          {/* Save button */}
          {showPreview && selectedCount > 0 && (
            <div className="import-actions">
              <button
                type="button"
                className="admin-btn"
                onClick={handleImport}
                disabled={isImporting}
              >
                {isImporting
                  ? 'Saving…'
                  : `Save ${selectedCount} selected ${activeTab === 'regions' ? 'region' : 'attraction'}${selectedCount !== 1 ? 's' : ''}`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
