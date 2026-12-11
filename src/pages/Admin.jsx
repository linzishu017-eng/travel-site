import { useEffect, useRef, useState } from 'react'
import { hasSupabase } from '../config/supabase'
import DataImportSection from '../components/admin/DataImportSection'
import { indonesiaMockData } from '../data/indonesia'
import {
  deleteCountry,
  fetchCountries,
  insertCountry,
  updateCountry,
} from '../services/countriesService'
import {
  deleteRegion,
  fetchRegions,
  insertRegion,
  updateRegion,
} from '../services/regionsService'
import {
  deleteAttraction,
  fetchAttractions,
  insertAttraction,
  updateAttraction,
} from '../services/attractionsService'
import { detectPossibleDuplicates } from '../utils/attractionDeduplication'
import {
  deleteHotel,
  fetchHotels,
  insertHotel,
  updateHotel,
} from '../services/hotelsService'
import {
  deleteBestTime,
  fetchBestTimeData,
  insertBestTime,
  updateBestTime,
} from '../services/bestTimeService'

// ─── Slug helper ──────────────────────────────────────────────────────────────

const toSlug = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

// ─── Initial state from mock data ─────────────────────────────────────────────

const INITIAL_COUNTRIES = [
  { id: 'indonesia', name: 'Indonesia', slug: 'indonesia', code: 'IDN' },
]

const INITIAL_REGIONS = indonesiaMockData.regions.map((name, i) => ({
  id: `mock-region-${i}`,
  countryId: 'indonesia',
  countryName: 'Indonesia',
  name,
  slug: name.toLowerCase().replace(/\s+/g, '-'),
}))

const INITIAL_ATTRACTIONS = indonesiaMockData.attractions.map((a) => ({
  id: a.id,
  slug: a.id,
  name: a.name,
  countryId: 'indonesia',
  regionId: null,
  region: a.region,
  latitude: a.latitude,
  longitude: a.longitude,
  description: '',
  imageUrl: '',
  hasBestTime: Boolean(a.bestTimeToVisit),
}))

const INITIAL_HOTELS = indonesiaMockData.attractions.flatMap((a) =>
  (a.hotels ?? []).map((h) => ({
    id: h.id,
    name: h.name,
    attractionId: a.id,
    attractionName: a.name,
    area: h.area,
    priceRange: h.priceRange,
    priceLabel: h.priceLabel,
    rating: h.rating,
    reason: h.reason ?? '',
    imageUrl: '',
    bookingUrl: h.bookingUrl ?? '',
  })),
)

const INITIAL_BEST_TIME_LIST = indonesiaMockData.attractions
  .filter((a) => a.bestTimeToVisit)
  .map((a, i) => ({
    id: `mock-bt-${i}`,
    attractionId: a.id,
    attractionName: a.name,
    bestMonths: a.bestTimeToVisit.bestMonths,
    weatherNotes: a.bestTimeToVisit.weatherNotes,
    crowdLevel: a.bestTimeToVisit.crowdLevel,
    reason: a.bestTimeToVisit.reason,
  }))

// ─── Constants ────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'countries', label: 'Countries' },
  { id: 'regions', label: 'Regions' },
  { id: 'attractions', label: 'Attractions' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'best-time', label: 'Best Time Data' },
  { id: 'data-import', label: 'Data Import' },
]

const CROWD_LEVELS = ['Low', 'Moderate', 'High']
const PRICE_RANGES = ['$', '$$', '$$$']

// ─── Shared primitives ────────────────────────────────────────────────────────

function SearchableList({ items, label, fields, children }) {
  const [query, setQuery] = useState('')
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const visible = words.length ? items.filter((item) => {
    const text = fields.map((field) => String(item[field] ?? '')).join(' ').toLowerCase()
    return words.every((word) => text.includes(word))
  }) : items

  return (
    <>
      <FormField label={label}>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </FormField>
      {words.length > 0 && <p role="status">{visible.length} of {items.length} records match.</p>}
      <ul className="admin-list">{visible.map(children)}</ul>
    </>
  )
}

function SectionHeading({ title, count }) {
  return (
    <div className="admin-section-head">
      <h2 className="admin-section-head__title">{title}</h2>
      {count !== undefined && (
        <span className="admin-section-head__count">{count}</span>
      )}
    </div>
  )
}

function FormField({ label, hint, children }) {
  return (
    <label className="admin-field">
      <span className="admin-field__label">{label}</span>
      {hint && <span className="admin-field__hint">{hint}</span>}
      {children}
    </label>
  )
}

function FormRow({ children }) {
  return <div className="admin-form-row">{children}</div>
}

function SuccessMessage({ text }) {
  return <p className="admin-form__success">{text}</p>
}

function ErrorMessage({ text }) {
  return (
    <p className="admin-form__error" role="alert">
      {text}
    </p>
  )
}

function RowActions({ onEdit, onDelete, isDeleting, disabled }) {
  return (
    <div className="admin-list__actions">
      <button
        type="button"
        className="admin-action admin-action--edit"
        onClick={onEdit}
        disabled={disabled || isDeleting}
      >
        Edit
      </button>
      <button
        type="button"
        className="admin-action admin-action--delete"
        onClick={onDelete}
        disabled={isDeleting}
      >
        {isDeleting ? '…' : 'Delete'}
      </button>
    </div>
  )
}

// ─── Supabase status ──────────────────────────────────────────────────────────

function SupabaseStatus() {
  if (hasSupabase()) {
    return (
      <div className="admin-notice admin-notice--ok">
        <strong>Supabase connected.</strong> New entries will be saved to the
        database when you submit a form.
      </div>
    )
  }
  return (
    <div className="admin-notice">
      <strong>Supabase is not configured yet.</strong> Add{' '}
      <code>VITE_SUPABASE_URL</code> and{' '}
      <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file to
      enable database saves. Changes are currently held in page memory only and
      reset on refresh.
    </div>
  )
}

// ─── Overview ─────────────────────────────────────────────────────────────────

function Overview({ countries, regions, attractions, hotels, isLoading }) {
  const missingBestTime = attractions.filter((a) => !a.hasBestTime).length

  return (
    <div className="admin-section">
      <SectionHeading title="Overview" />

      {isLoading && (
        <div className="admin-notice">Syncing from database…</div>
      )}

      <div className="admin-stats">
        <div className="admin-stat">
          <span className="admin-stat__value">{countries.length}</span>
          <span className="admin-stat__label">Countries</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__value">{regions.length}</span>
          <span className="admin-stat__label">Regions</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__value">{attractions.length}</span>
          <span className="admin-stat__label">Attractions</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__value">{hotels.length}</span>
          <span className="admin-stat__label">Hotels</span>
        </div>
        <div className="admin-stat admin-stat--warn">
          <span className="admin-stat__value">{missingBestTime}</span>
          <span className="admin-stat__label">Missing Best Time</span>
        </div>
      </div>

      <SupabaseStatus />
    </div>
  )
}

// ─── Countries ────────────────────────────────────────────────────────────────

const EMPTY_COUNTRY = { name: '', code: '' }

function CountriesSection({ countries, onAdd, onUpdate, onDelete }) {
  const [form, setForm] = useState(EMPTY_COUNTRY)
  const [editingId, setEditingId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(null)

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
    setSaveError(null)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setForm({ name: item.name, code: item.code ?? '' })
    setSaved(false)
    setSaveError(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(EMPTY_COUNTRY)
    setSaved(false)
    setSaveError(null)
  }

  async function handleDelete(id) {
    setDeletingId(id)
    setSaveError(null)
    const err = await deleteCountry(id)
    setDeletingId(null)
    if (err) {
      setSaveError(`Delete failed: ${err}`)
    } else {
      onDelete(id)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return

    const payload = {
      name: form.name.trim(),
      slug: toSlug(form.name),
      code: form.code.trim().toUpperCase() || null,
    }

    setIsSaving(true)
    setSaveError(null)
    setSaved(false)

    if (editingId) {
      const err = await updateCountry(editingId, payload)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
      } else {
        onUpdate(editingId, payload)
        setEditingId(null)
        setForm(EMPTY_COUNTRY)
        setSaved(true)
      }
    } else {
      const newItem = { id: crypto.randomUUID(), ...payload }
      const err = await insertCountry(newItem)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
        return
      }
      onAdd(newItem)
      setForm(EMPTY_COUNTRY)
      setSaved(true)
    }
  }

  return (
    <div className="admin-section">
      <SectionHeading title="Countries" count={countries.length} />

      <SearchableList items={countries} label="Search countries by name, code or slug" fields={['name', 'code', 'slug']}>
        {(c) => (
          <li key={c.id} className="admin-list__item">
            <span className="admin-list__name">{c.name}</span>
            {c.code && <span className="admin-list__meta">{c.code}</span>}
            <span className="admin-list__aside">{c.slug}</span>
            <RowActions
              onEdit={() => startEdit(c)}
              onDelete={() => handleDelete(c.id)}
              isDeleting={deletingId === c.id}
              disabled={isSaving || !!deletingId}
            />
          </li>
        )}
      </SearchableList>

      <div className="admin-form-card">
        <h3 className="admin-form-card__heading">
          {editingId ? 'Edit Country' : 'Add Country'}
        </h3>
        <form className="admin-form" onSubmit={handleSubmit}>
          <FormRow>
            <FormField label="Country Name">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. Vietnam"
                disabled={isSaving}
              />
            </FormField>
            <FormField label="ISO Code" hint="3-letter code, e.g. VNM">
              <input
                type="text"
                maxLength={3}
                value={form.code}
                onChange={(e) => setField('code', e.target.value)}
                placeholder="VNM"
                disabled={isSaving}
              />
            </FormField>
          </FormRow>
          {saved && (
            <SuccessMessage
              text={
                editingId
                  ? 'Country updated.'
                  : hasSupabase()
                    ? 'Saved to Supabase.'
                    : 'Added locally.'
              }
            />
          )}
          {saveError && <ErrorMessage text={saveError} />}
          <div className="admin-form-actions">
            {editingId && (
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                onClick={cancelEdit}
                disabled={isSaving}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="admin-btn" disabled={isSaving}>
              {isSaving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Country'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Regions ──────────────────────────────────────────────────────────────────

function emptyRegion(countries) {
  return { name: '', countryId: countries[0]?.id ?? '' }
}

function RegionsSection({ regions, countries, onAdd, onUpdate, onDelete }) {
  const [form, setForm] = useState(() => emptyRegion(countries))
  const [editingId, setEditingId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(null)

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
    setSaveError(null)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setForm({ name: item.name, countryId: item.countryId ?? countries[0]?.id ?? '' })
    setSaved(false)
    setSaveError(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyRegion(countries))
    setSaved(false)
    setSaveError(null)
  }

  async function handleDelete(id) {
    setDeletingId(id)
    setSaveError(null)
    const err = await deleteRegion(id)
    setDeletingId(null)
    if (err) {
      setSaveError(`Delete failed: ${err}`)
    } else {
      onDelete(id)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return

    const country = countries.find((c) => c.id === form.countryId)
    const payload = {
      name: form.name.trim(),
      slug: toSlug(form.name),
      countryId: form.countryId,
      countryName: country?.name ?? '',
    }

    setIsSaving(true)
    setSaveError(null)
    setSaved(false)

    if (editingId) {
      const err = await updateRegion(editingId, payload)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
      } else {
        onUpdate(editingId, payload)
        setEditingId(null)
        setForm(emptyRegion(countries))
        setSaved(true)
      }
    } else {
      const newItem = { id: crypto.randomUUID(), ...payload }
      const err = await insertRegion(newItem)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
        return
      }
      onAdd(newItem)
      setForm(emptyRegion(countries))
      setSaved(true)
    }
  }

  return (
    <div className="admin-section">
      <SectionHeading title="Regions" count={regions.length} />

      <SearchableList items={regions} label="Search regions by name, country or slug" fields={['name', 'countryName', 'slug']}>
        {(r) => (
          <li key={r.id} className="admin-list__item">
            <span className="admin-list__name">{r.name}</span>
            <span className="admin-list__meta">{r.countryName}</span>
            <span className="admin-list__aside">{r.slug}</span>
            <RowActions
              onEdit={() => startEdit(r)}
              onDelete={() => handleDelete(r.id)}
              isDeleting={deletingId === r.id}
              disabled={isSaving || !!deletingId}
            />
          </li>
        )}
      </SearchableList>

      <div className="admin-form-card">
        <h3 className="admin-form-card__heading">
          {editingId ? 'Edit Region' : 'Add Region'}
        </h3>
        <form className="admin-form" onSubmit={handleSubmit}>
          <FormRow>
            <FormField label="Region Name">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. West Papua"
                disabled={isSaving}
              />
            </FormField>
            <FormField label="Country">
              <select
                value={form.countryId}
                onChange={(e) => setField('countryId', e.target.value)}
                disabled={isSaving}
              >
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>
          </FormRow>
          {saved && (
            <SuccessMessage
              text={
                editingId
                  ? 'Region updated.'
                  : hasSupabase()
                    ? 'Saved to Supabase.'
                    : 'Added locally.'
              }
            />
          )}
          {saveError && <ErrorMessage text={saveError} />}
          <div className="admin-form-actions">
            {editingId && (
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                onClick={cancelEdit}
                disabled={isSaving}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="admin-btn" disabled={isSaving}>
              {isSaving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Region'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Attractions ──────────────────────────────────────────────────────────────

function emptyAttraction(countries) {
  return {
    name: '',
    countryId: countries[0]?.id ?? '',
    regionId: '',
    latitude: '',
    longitude: '',
    description: '',
    imageUrl: '',
  }
}

function AttractionsSection({ attractions, countries, regions, onAdd, onUpdate, onDelete }) {
  const possibleDuplicates = detectPossibleDuplicates(attractions)
  const [form, setForm] = useState(() => emptyAttraction(countries))
  const [editingId, setEditingId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(null)

  // Regions that belong to the selected country.
  const countryRegions = regions.filter((r) => r.countryId === form.countryId)

  const [qualityFilter, setQualityFilter] = useState('all')
  const filteredAttractions = attractions.filter((attraction) => {
    if (qualityFilter === 'duplicates') return possibleDuplicates.has(attraction.id)
    if (qualityFilter === 'missing-best-time') return !attraction.hasBestTime
    if (qualityFilter === 'missing-coordinates') return attraction.latitude == null || attraction.longitude == null
    return true
  })

  function setField(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      // Reset region when country changes.
      if (field === 'countryId') next.regionId = ''
      return next
    })
    setSaved(false)
    setSaveError(null)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setForm({
      name: item.name,
      countryId: item.countryId ?? countries[0]?.id ?? '',
      regionId: item.regionId ?? '',
      latitude: item.latitude ?? '',
      longitude: item.longitude ?? '',
      description: item.description ?? '',
      imageUrl: item.imageUrl ?? '',
    })
    setSaved(false)
    setSaveError(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyAttraction(countries))
    setSaved(false)
    setSaveError(null)
  }

  async function handleDelete(id) {
    setDeletingId(id)
    setSaveError(null)
    const err = await deleteAttraction(id)
    setDeletingId(null)
    if (err) {
      setSaveError(`Delete failed: ${err}`)
    } else {
      onDelete(id)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return

    const payload = {
      name: form.name.trim(),
      slug: toSlug(form.name),
      countryId: form.countryId,
      regionId: form.regionId || null,
      region: regions.find((r) => r.id === form.regionId)?.name ?? '',
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
    }

    setIsSaving(true)
    setSaveError(null)
    setSaved(false)

    if (editingId) {
      const err = await updateAttraction(editingId, payload)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
      } else {
        onUpdate(editingId, payload)
        setEditingId(null)
        setForm(emptyAttraction(countries))
        setSaved(true)
      }
    } else {
      const newItem = {
        id: crypto.randomUUID(),
        ...payload,
        hasBestTime: false,
      }
      const err = await insertAttraction(newItem)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
        return
      }
      onAdd(newItem)
      setForm(emptyAttraction(countries))
      setSaved(true)
    }
  }

  return (
    <div className="admin-section">
      <SectionHeading title="Attractions" count={attractions.length} />

      <FormField label="Attraction records">
        <select value={qualityFilter} onChange={(event) => setQualityFilter(event.target.value)}>
          <option value="all">All attractions</option>
          <option value="duplicates">Possible duplicates</option>
          <option value="missing-best-time">Missing best time data</option>
          <option value="missing-coordinates">Missing map coordinates</option>
        </select>
      </FormField>
      {qualityFilter !== 'all' && <p role="status">{filteredAttractions.length} matching attractions.</p>}
      <SearchableList items={filteredAttractions} label="Search attractions by name, region or slug" fields={['name', 'region', 'slug']}>
        {(a) => (
          <li key={a.id} className="admin-list__item">
            <span className="admin-list__name">{a.name}</span>
            <span className="admin-list__meta">{a.region}</span>
            <span
              className={`admin-badge ${
                a.hasBestTime ? 'admin-badge--ok' : 'admin-badge--warn'
              }`}
            >
              {a.hasBestTime ? 'Best time ✓' : 'No best time'}
            </span>
            {possibleDuplicates.has(a.id) && (
              <span className="admin-badge admin-badge--dup" title="Another record in this list has the same or very similar name.">
                Possible duplicate
              </span>
            )}
            <RowActions
              onEdit={() => startEdit(a)}
              onDelete={() => handleDelete(a.id)}
              isDeleting={deletingId === a.id}
              disabled={isSaving || !!deletingId}
            />
          </li>
        )}
      </SearchableList>

      <div className="admin-form-card">
        <h3 className="admin-form-card__heading">
          {editingId ? 'Edit Attraction' : 'Add Attraction'}
        </h3>
        <form className="admin-form" onSubmit={handleSubmit}>
          <FormRow>
            <FormField label="Attraction Name">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. Raja Ampat"
                disabled={isSaving}
              />
            </FormField>
            <FormField label="Country">
              <select
                value={form.countryId}
                onChange={(e) => setField('countryId', e.target.value)}
                disabled={isSaving}
              >
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>
          </FormRow>

          {countryRegions.length > 0 && (
            <FormField label="Region">
              <select
                value={form.regionId}
                onChange={(e) => setField('regionId', e.target.value)}
                disabled={isSaving}
              >
                <option value="">— no specific region —</option>
                {countryRegions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </FormField>
          )}

          <FormRow>
            <FormField label="Latitude" hint="Decimal degrees, e.g. -8.34">
              <input
                type="number"
                step="any" min={-90} max={90}
                value={form.latitude}
                onChange={(e) => setField('latitude', e.target.value)}
                placeholder="-8.3405"
                disabled={isSaving}
              />
            </FormField>
            <FormField label="Longitude" hint="Decimal degrees, e.g. 115.09">
              <input
                type="number"
                step="any" min={-180} max={180}
                value={form.longitude}
                onChange={(e) => setField('longitude', e.target.value)}
                placeholder="115.092"
                disabled={isSaving}
              />
            </FormField>
          </FormRow>

          <FormField label="Description">
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Short description of this attraction…"
              disabled={isSaving}
            />
          </FormField>

          <FormField label="Image URL" hint="Direct link to a cover image (optional)">
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setField('imageUrl', e.target.value)}
              placeholder="https://example.com/image.jpg"
              disabled={isSaving}
            />
          </FormField>

          {saved && (
            <SuccessMessage
              text={
                editingId
                  ? 'Attraction updated.'
                  : hasSupabase()
                    ? 'Saved to Supabase.'
                    : 'Added locally.'
              }
            />
          )}
          {saveError && <ErrorMessage text={saveError} />}
          <div className="admin-form-actions">
            {editingId && (
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                onClick={cancelEdit}
                disabled={isSaving}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="admin-btn" disabled={isSaving}>
              {isSaving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Attraction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Hotels ───────────────────────────────────────────────────────────────────

function emptyHotel(attractions) {
  return {
    name: '',
    attractionId: attractions[0]?.id ?? '',
    area: '',
    priceRange: '$',
    priceLabel: '',
    rating: '',
    reason: '',
    imageUrl: '',
    bookingUrl: '',
  }
}

function HotelsSection({ hotels, attractions, onAdd, onUpdate, onDelete }) {
  const [form, setForm] = useState(() => emptyHotel(attractions))
  const [editingId, setEditingId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(null)

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
    setSaveError(null)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setForm({
      name: item.name,
      attractionId: item.attractionId ?? attractions[0]?.id ?? '',
      area: item.area ?? '',
      priceRange: item.priceRange ?? '$',
      priceLabel: item.priceLabel ?? '',
      rating: item.rating ?? '',
      reason: item.reason ?? '',
      imageUrl: item.imageUrl ?? '',
      bookingUrl: item.bookingUrl ?? '',
    })
    setSaved(false)
    setSaveError(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyHotel(attractions))
    setSaved(false)
    setSaveError(null)
  }

  async function handleDelete(id) {
    setDeletingId(id)
    setSaveError(null)
    const err = await deleteHotel(id)
    setDeletingId(null)
    if (err) {
      setSaveError(`Delete failed: ${err}`)
    } else {
      onDelete(id)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return

    const attraction = attractions.find((a) => a.id === form.attractionId)
    const payload = {
      name: form.name.trim(),
      attractionId: form.attractionId,
      attractionName: attraction?.name ?? '',
      area: form.area.trim(),
      priceRange: form.priceRange,
      priceLabel: form.priceLabel.trim(),
      rating: parseFloat(form.rating) || 0,
      reason: form.reason.trim(),
      imageUrl: form.imageUrl.trim(),
      bookingUrl: form.bookingUrl.trim(),
    }

    setIsSaving(true)
    setSaveError(null)
    setSaved(false)

    if (editingId) {
      const err = await updateHotel(editingId, payload)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
      } else {
        onUpdate(editingId, payload)
        setEditingId(null)
        setForm(emptyHotel(attractions))
        setSaved(true)
      }
    } else {
      const newItem = { id: crypto.randomUUID(), ...payload }
      const err = await insertHotel(newItem)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
        return
      }
      onAdd(newItem)
      setForm(emptyHotel(attractions))
      setSaved(true)
    }
  }

  return (
    <div className="admin-section">
      <SectionHeading title="Hotels" count={hotels.length} />

      <SearchableList items={hotels} label="Search hotels by name, area or attraction" fields={['name', 'area', 'attractionName']}>
        {(h) => (
          <li key={h.id} className="admin-list__item">
            <span className="admin-list__name">{h.name}</span>
            <span className="admin-list__meta">{h.attractionName}</span>
            <span className="admin-list__aside">
              {h.priceRange}
              {h.priceLabel ? ` · ${h.priceLabel}` : ''}
            </span>
            <RowActions
              onEdit={() => startEdit(h)}
              onDelete={() => handleDelete(h.id)}
              isDeleting={deletingId === h.id}
              disabled={isSaving || !!deletingId}
            />
          </li>
        )}
      </SearchableList>

      <div className="admin-form-card">
        <h3 className="admin-form-card__heading">
          {editingId ? 'Edit Hotel' : 'Add Hotel'}
        </h3>
        <form className="admin-form" onSubmit={handleSubmit}>
          <FormRow>
            <FormField label="Hotel Name">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. Raja Ampat Dive Lodge"
                disabled={isSaving}
              />
            </FormField>
            <FormField label="Attraction">
              <select
                value={form.attractionId}
                onChange={(e) => setField('attractionId', e.target.value)}
                disabled={isSaving}
              >
                {attractions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </FormField>
          </FormRow>

          <FormRow>
            <FormField label="Area / Location">
              <input
                type="text"
                value={form.area}
                onChange={(e) => setField('area', e.target.value)}
                placeholder="e.g. Waisai"
                disabled={isSaving}
              />
            </FormField>
            <FormField label="Price Range">
              <select
                value={form.priceRange}
                onChange={(e) => setField('priceRange', e.target.value)}
                disabled={isSaving}
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </FormField>
          </FormRow>

          <FormRow>
            <FormField label="Price Label" hint="e.g. $45–80/night">
              <input
                type="text"
                value={form.priceLabel}
                onChange={(e) => setField('priceLabel', e.target.value)}
                placeholder="$45–80/night"
                disabled={isSaving}
              />
            </FormField>
            <FormField label="Rating" hint="1.0 – 5.0">
              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={(e) => setField('rating', e.target.value)}
                placeholder="4.5"
                disabled={isSaving}
              />
            </FormField>
          </FormRow>

          <FormField label="Recommendation Reason">
            <textarea
              rows={2}
              value={form.reason}
              onChange={(e) => setField('reason', e.target.value)}
              placeholder="Why is this hotel recommended for visitors?"
              disabled={isSaving}
            />
          </FormField>

          <FormField label="Image URL" hint="Direct link to a hotel image (optional)">
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setField('imageUrl', e.target.value)}
              placeholder="https://example.com/hotel.jpg"
              disabled={isSaving}
            />
          </FormField>

          <FormField label="Booking URL" hint="Link to booking page (optional)">
            <input
              type="url"
              value={form.bookingUrl}
              onChange={(e) => setField('bookingUrl', e.target.value)}
              placeholder="https://booking.com/hotel/…"
              disabled={isSaving}
            />
          </FormField>

          {saved && (
            <SuccessMessage
              text={
                editingId
                  ? 'Hotel updated.'
                  : hasSupabase()
                    ? 'Saved to Supabase.'
                    : 'Added locally.'
              }
            />
          )}
          {saveError && <ErrorMessage text={saveError} />}
          <div className="admin-form-actions">
            {editingId && (
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                onClick={cancelEdit}
                disabled={isSaving}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="admin-btn" disabled={isSaving}>
              {isSaving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Hotel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Best Time Data ───────────────────────────────────────────────────────────

function emptyBestTime(attractions) {
  return {
    attractionId: attractions[0]?.id ?? '',
    bestMonths: '',
    weatherNotes: '',
    crowdLevel: 'Moderate',
    reason: '',
  }
}

function BestTimeSection({
  attractions,
  bestTimeList,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [form, setForm] = useState(() => emptyBestTime(attractions))
  const [editingId, setEditingId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const monthsInput = useRef(null)
  const missing = attractions.filter((a) => !a.hasBestTime)

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
    setSaveError(null)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setForm({
      attractionId: item.attractionId,
      bestMonths: item.bestMonths.join(', '),
      weatherNotes: item.weatherNotes,
      crowdLevel: item.crowdLevel,
      reason: item.reason,
    })
    setSaved(false)
    setSaveError(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyBestTime(attractions))
    setSaved(false)
    setSaveError(null)
  }

  async function handleDelete(id, attractionId) {
    setDeletingId(id)
    setSaveError(null)
    const err = await deleteBestTime(id)
    setDeletingId(null)
    if (err) {
      setSaveError(`Delete failed: ${err}`)
    } else {
      onDelete(id, attractionId)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.attractionId || !form.bestMonths.trim()) return

    const bestMonths = form.bestMonths
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean)

    const payload = {
      attractionId: form.attractionId,
      bestMonths,
      weatherNotes: form.weatherNotes.trim(),
      crowdLevel: form.crowdLevel,
      reason: form.reason.trim(),
    }

    setIsSaving(true)
    setSaveError(null)
    setSaved(false)

    if (editingId) {
      const err = await updateBestTime(editingId, payload)
      setIsSaving(false)
      if (err) {
        setSaveError(`Save failed: ${err}`)
      } else {
        const attraction = attractions.find((a) => a.id === payload.attractionId)
        onUpdate(editingId, {
          ...payload,
          attractionName: attraction?.name ?? '',
        })
        setEditingId(null)
        setForm(emptyBestTime(attractions))
        setSaved(true)
      }
    } else {
      const { id, error: insertErr } = await insertBestTime(payload)
      setIsSaving(false)
      if (insertErr) {
        setSaveError(`Save failed: ${insertErr}`)
        return
      }
      setSaved(true)
      const attraction = attractions.find((a) => a.id === payload.attractionId)
      onAdd({
        id: id ?? `local-bt-${Date.now()}`,
        attractionId: payload.attractionId,
        attractionName: attraction?.name ?? '',
        bestMonths: payload.bestMonths,
        weatherNotes: payload.weatherNotes,
        crowdLevel: payload.crowdLevel,
        reason: payload.reason,
      })
      setForm(emptyBestTime(attractions))
    }
  }

  return (
    <div className="admin-section">
      <SectionHeading title="Best Time Data" count={bestTimeList.length} />

      {bestTimeList.length > 0 && (
        <SearchableList items={bestTimeList} label="Search best time records by attraction, month or crowd level" fields={['attractionName', 'bestMonths', 'crowdLevel']}>
          {(bt) => (
            <li key={bt.id} className="admin-list__item">
              <span className="admin-list__name">{bt.attractionName}</span>
              <span className="admin-list__meta">
                {bt.bestMonths.join(', ')}
              </span>
              <span className="admin-list__aside">{bt.crowdLevel}</span>
              <RowActions
                onEdit={() => startEdit(bt)}
                onDelete={() => handleDelete(bt.id, bt.attractionId)}
                isDeleting={deletingId === bt.id}
                disabled={isSaving || !!deletingId}
              />
            </li>
          )}
        </SearchableList>
      )}

      {missing.length > 0 && (
        <div className="admin-group">
          <p className="admin-group__label">Missing best time data</p>
          <ul className="admin-list">
            {missing.map((a) => (
              <li key={a.id} className="admin-list__item">
                <span className="admin-list__name">{a.name}</span>
                <span className="admin-list__meta">{a.region}</span>
                <button type="button" className="admin-btn admin-btn--ghost" disabled={isSaving}
                  onClick={() => {
                    setEditingId(null)
                    setSaved(false)
                    setSaveError(null)
                    setForm({ ...emptyBestTime(attractions), attractionId: a.id })
                    monthsInput.current?.focus()
                  }}
                >
                  Add best time
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {missing.length === 0 && attractions.length > 0 && (
        <div className="admin-notice admin-notice--ok">
          All attractions have best time data.
        </div>
      )}

      <div className="admin-form-card">
        <h3 className="admin-form-card__heading">
          {editingId ? 'Edit Best Time Data' : 'Add Best Time Data'}
        </h3>
        <form className="admin-form" onSubmit={handleSubmit}>
          <FormField label="Attraction">
            <select
              value={form.attractionId}
              onChange={(e) => setField('attractionId', e.target.value)}
              disabled={isSaving}
            >
              {attractions.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                  {a.hasBestTime ? ' ✓' : ''}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Best Months"
            hint="Comma-separated, e.g. Apr, May, Jun"
          >
            <input
              type="text"
              ref={monthsInput}
              value={form.bestMonths}
              onChange={(e) => setField('bestMonths', e.target.value)}
              placeholder="Apr, May, Jun, Jul"
              disabled={isSaving}
            />
          </FormField>

          <FormField label="Weather Notes">
            <textarea
              rows={2}
              value={form.weatherNotes}
              onChange={(e) => setField('weatherNotes', e.target.value)}
              placeholder="Describe the weather conditions during best months…"
              disabled={isSaving}
            />
          </FormField>

          <FormRow>
            <FormField label="Crowd Level">
              <select
                value={form.crowdLevel}
                onChange={(e) => setField('crowdLevel', e.target.value)}
                disabled={isSaving}
              >
                {CROWD_LEVELS.map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </select>
            </FormField>
          </FormRow>

          <FormField label="Recommendation Reason">
            <textarea
              rows={2}
              value={form.reason}
              onChange={(e) => setField('reason', e.target.value)}
              placeholder="Why is this the best time to visit?"
              disabled={isSaving}
            />
          </FormField>

          {saved && (
            <SuccessMessage
              text={
                editingId
                  ? 'Best time data updated.'
                  : hasSupabase()
                    ? 'Saved to Supabase.'
                    : 'Added locally.'
              }
            />
          )}
          {saveError && <ErrorMessage text={saveError} />}
          <div className="admin-form-actions">
            {editingId && (
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                onClick={cancelEdit}
                disabled={isSaving}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="admin-btn" disabled={isSaving}>
              {isSaving
                ? 'Saving…'
                : editingId
                  ? 'Save Changes'
                  : 'Add Best Time Data'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Root component ───────────────────────────────────────────────────────────

export default function Admin() {
  const [activeSection, setActiveSection] = useState('overview')
  const [isLoading, setIsLoading] = useState(false)
  const [countries, setCountries] = useState(INITIAL_COUNTRIES)
  const [regions, setRegions] = useState(INITIAL_REGIONS)
  const [attractions, setAttractions] = useState(INITIAL_ATTRACTIONS)
  const [hotels, setHotels] = useState(INITIAL_HOTELS)
  const [bestTimeList, setBestTimeList] = useState(INITIAL_BEST_TIME_LIST)

  // Hydrate all lists from Supabase on mount.
  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      const [countryData, regionData, attractionData, hotelData, bestTimeData] =
        await Promise.all([
          fetchCountries(),
          fetchRegions(),
          fetchAttractions(),
          fetchHotels(),
          fetchBestTimeData(),
        ])
      setCountries(countryData)
      setRegions(regionData)
      setAttractions(attractionData)
      setHotels(hotelData)
      setBestTimeList(bestTimeData)
      setIsLoading(false)
    }

    loadData()
  }, [])

  // ── Country handlers ────────────────────────────────────────────────────────

  function addCountry(country) {
    setCountries((prev) => [...prev, country])
  }

  function updateCountryItem(id, data) {
    setCountries((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...data } : c)),
    )
  }

  function removeCountry(id) {
    setCountries((prev) => prev.filter((c) => c.id !== id))
  }

  // ── Region handlers ─────────────────────────────────────────────────────────

  function addRegion(region) {
    setRegions((prev) => [...prev, region])
  }

  function updateRegionItem(id, data) {
    setRegions((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...data } : r)),
    )
  }

  function removeRegion(id) {
    setRegions((prev) => prev.filter((r) => r.id !== id))
  }

  // ── Attraction handlers ─────────────────────────────────────────────────────

  function addAttraction(attraction) {
    setAttractions((prev) => [...prev, attraction])
  }

  function updateAttractionItem(id, data) {
    setAttractions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...data } : a)),
    )
  }

  function removeAttraction(id) {
    setAttractions((prev) => prev.filter((a) => a.id !== id))
  }

  // ── Hotel handlers ──────────────────────────────────────────────────────────

  function addHotel(hotel) {
    setHotels((prev) => [...prev, hotel])
  }

  function updateHotelItem(id, data) {
    setHotels((prev) =>
      prev.map((h) => (h.id === id ? { ...h, ...data } : h)),
    )
  }

  function removeHotel(id) {
    setHotels((prev) => prev.filter((h) => h.id !== id))
  }

  // ── Best time handlers ──────────────────────────────────────────────────────

  function addBestTime(newRecord) {
    setBestTimeList((prev) => [newRecord, ...prev])
    setAttractions((prev) =>
      prev.map((a) =>
        a.id === newRecord.attractionId ? { ...a, hasBestTime: true } : a,
      ),
    )
  }

  function updateBestTimeItem(id, data) {
    setBestTimeList((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...data } : b)),
    )
  }

  function removeBestTime(id, attractionId) {
    const nextList = bestTimeList.filter((b) => b.id !== id)
    setBestTimeList(nextList)
    const stillHas = nextList.some((b) => b.attractionId === attractionId)
    if (!stillHas) {
      setAttractions((prev) =>
        prev.map((a) =>
          a.id === attractionId ? { ...a, hasBestTime: false } : a,
        ),
      )
    }
  }

  // ── Import handlers ──────────────────────────────────────────────────────────

  function handleRegionsImported(newItems) {
    setRegions((prev) => [...prev, ...newItems])
  }

  function handleAttractionsImported(newItems) {
    setAttractions((prev) => [...prev, ...newItems])
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">Travel CMS</div>
        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav__item${
                activeSection === item.id ? ' admin-nav__item--active' : ''
              }`}
              onClick={() => setActiveSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        {activeSection === 'overview' && (
          <Overview
            countries={countries}
            regions={regions}
            attractions={attractions}
            hotels={hotels}
            isLoading={isLoading}
          />
        )}
        {activeSection === 'countries' && (
          <CountriesSection
            countries={countries}
            onAdd={addCountry}
            onUpdate={updateCountryItem}
            onDelete={removeCountry}
          />
        )}
        {activeSection === 'regions' && (
          <RegionsSection
            regions={regions}
            countries={countries}
            onAdd={addRegion}
            onUpdate={updateRegionItem}
            onDelete={removeRegion}
          />
        )}
        {activeSection === 'attractions' && (
          <AttractionsSection
            attractions={attractions}
            countries={countries}
            regions={regions}
            onAdd={addAttraction}
            onUpdate={updateAttractionItem}
            onDelete={removeAttraction}
          />
        )}
        {activeSection === 'hotels' && (
          <HotelsSection
            hotels={hotels}
            attractions={attractions}
            onAdd={addHotel}
            onUpdate={updateHotelItem}
            onDelete={removeHotel}
          />
        )}
        {activeSection === 'best-time' && (
          <BestTimeSection
            attractions={attractions}
            bestTimeList={bestTimeList}
            onAdd={addBestTime}
            onUpdate={updateBestTimeItem}
            onDelete={removeBestTime}
          />
        )}
        {activeSection === 'data-import' && (
          <DataImportSection
            supabaseCountries={countries}
            regions={regions}
            attractions={attractions}
            onCountryAdded={addCountry}
            onRegionsAdded={handleRegionsImported}
            onAttractionsAdded={handleAttractionsImported}
          />
        )}
      </main>
    </div>
  )
}
