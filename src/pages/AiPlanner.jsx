import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { generateItinerary } from '../services/plannerService'
import { lookupCountry } from '../data/countriesDataset'

// ─── Constants ────────────────────────────────────────────────────────────────

const ACTIVITY_OPTIONS = [
  { id: 'culture',    label: 'Culture & History' },
  { id: 'nature',     label: 'Nature & Wildlife' },
  { id: 'food',       label: 'Food & Cuisine' },
  { id: 'adventure',  label: 'Adventure Sports' },
  { id: 'beach',      label: 'Beach & Coast' },
  { id: 'shopping',   label: 'Shopping' },
  { id: 'art',        label: 'Art & Architecture' },
  { id: 'wellness',   label: 'Wellness & Spa' },
]

const INITIAL_FORM = {
  destination:   '',
  days:          5,
  budget:        1000,
  currency:      'USD',
  travelStyle:   'solo',
  pace:          'balanced',
  activities:    [],
  avoid:         '',
  accommodation: 'mid',
  startingCity:  '',
  startDate:     '',
  freePrompt:    '',
}

const EXAMPLE_PROMPTS = [
  'Plan a 5-day cultural trip to Japan, $2000 budget, no seafood.',
  '7 days in Italy for a couple — mix of art, food & countryside.',
  '10 days exploring Southeast Asia, backpacker budget, love adventure.',
  'Family trip to Thailand for 2 weeks, kid-friendly activities only.',
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="planner-message planner-message--ai">
      <div className="planner-message__avatar" aria-hidden="true">✦</div>
      <div className="planner-typing">
        <span /><span /><span />
      </div>
    </div>
  )
}

function UserMessage({ text }) {
  return (
    <div className="planner-message planner-message--user">
      <div className="planner-message__bubble--user">{text}</div>
    </div>
  )
}

// ─── AI response renderers ────────────────────────────────────────────────────

function ScheduleTimeline({ schedule }) {
  return (
    <ol className="planner-timeline">
      {schedule.map((item, i) => (
        <li key={i} className={`planner-timeline__item planner-tl--${item.type}`}>
          <span className="planner-timeline__time">{item.time}</span>
          <span className="planner-timeline__icon" aria-hidden="true">{item.icon}</span>
          <div className="planner-timeline__body">
            <span className="planner-timeline__activity">{item.activity}</span>
            {item.duration && item.duration !== '—' && (
              <span className="planner-timeline__meta">{item.duration}</span>
            )}
            {item.cost && (
              <span className="planner-timeline__cost">{item.cost}</span>
            )}
            {(item.note || item.tip) && (
              <p className="planner-timeline__note">
                {item.tip ? `💡 ${item.tip}` : `ℹ️ ${item.note}`}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

function DayCard({ day, index, isOpen, onToggle }) {
  const typeColors = {
    food: 'var(--planner-food)',
    nature: 'var(--planner-nature)',
    culture: 'var(--planner-culture)',
    adventure: 'var(--planner-adventure)',
    leisure: 'var(--planner-leisure)',
    transport: 'var(--planner-transport)',
    accommodation: 'var(--planner-accom)',
  }

  return (
    <div className={`planner-day-card${isOpen ? ' planner-day-card--open' : ''}`}>
      <button
        type="button"
        className="planner-day-card__header"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="planner-day-card__num">Day {day.dayNumber}</span>
        <span className="planner-day-card__title">{day.title}</span>
        <span className="planner-day-card__theme">{day.theme}</span>
        <span className="planner-day-card__chevron" aria-hidden="true">
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {isOpen && (
        <div className="planner-day-card__body">
          <ScheduleTimeline schedule={day.schedule} />

          <div className="planner-day-meta">
            <div className="planner-day-meta__row">
              <span className="planner-day-meta__label">🏨 Overnight</span>
              <span>{day.overnight}</span>
            </div>
            <div className="planner-day-meta__row">
              <span className="planner-day-meta__label">🚌 Transport</span>
              <span>{day.transport}</span>
            </div>
            <div className="planner-day-meta__row">
              <span className="planner-day-meta__label">📝 Note</span>
              <span>{day.estimatedDay}</span>
            </div>
            <div className="planner-day-meta__meals">
              <span className="planner-day-meta__label">🍽️ Meals</span>
              <ul>
                <li><strong>Breakfast:</strong> {day.meals.breakfast}</li>
                <li><strong>Lunch:</strong> {day.meals.lunch}</li>
                <li><strong>Dinner:</strong> {day.meals.dinner}</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function BudgetBreakdown({ breakdown, total }) {
  return (
    <div className="planner-budget">
      <div className="planner-budget__total">
        Total budget: <strong>{total}</strong>
      </div>
      <ul className="planner-budget__list">
        {breakdown.map((item) => (
          <li key={item.category} className="planner-budget__item">
            <div className="planner-budget__row">
              <span className="planner-budget__icon">{item.icon}</span>
              <span className="planner-budget__cat">{item.category}</span>
              <span className="planner-budget__amount">{item.amount}</span>
              <span className="planner-budget__pct">{item.percentage}%</span>
            </div>
            <div className="planner-budget__bar-track">
              <div
                className="planner-budget__bar-fill"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
            <p className="planner-budget__note">{item.note}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function HotelCard({ hotel }) {
  const stars = Math.round(hotel.rating)
  return (
    <div className="planner-hotel-card">
      <div className="planner-hotel-card__top">
        <span className="planner-hotel-card__name">{hotel.name}</span>
        <span className="planner-hotel-card__price">{hotel.priceRange}</span>
      </div>
      <div className="planner-hotel-card__meta">
        <span className="planner-hotel-card__area">📍 {hotel.area}</span>
        <span className="planner-hotel-card__type">{hotel.type}</span>
      </div>
      <div className="planner-hotel-card__stars" aria-label={`${hotel.rating} out of 5`}>
        {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
        <span className="planner-hotel-card__rating">{hotel.rating.toFixed(1)}</span>
      </div>
      <p className="planner-hotel-card__desc">{hotel.description}</p>
      <p className="planner-hotel-card__best">
        <strong>Best for:</strong> {hotel.bestFor}
      </p>
    </div>
  )
}

function AiItinerary({ data }) {
  const [openDays, setOpenDays] = useState(() => {
    // Open the first day by default
    const s = {}
    if (data.itinerary?.length) s[0] = true
    return s
  })

  function toggleDay(i) {
    setOpenDays((prev) => ({ ...prev, [i]: !prev[i] }))
  }

  function expandAll() {
    const all = {}
    data.itinerary.forEach((_, i) => { all[i] = true })
    setOpenDays(all)
  }

  function collapseAll() {
    setOpenDays({})
  }

  return (
    <div className="planner-message planner-message--ai">
      <div className="planner-message__avatar" aria-hidden="true">✦</div>
      <div className="planner-message__bubble planner-message__bubble--ai">

        {/* Header */}
        <div className="planner-response-header">
          <div className="planner-response-header__title">
            <span className="planner-response-header__dest">{data.destination}</span>
            <span className="planner-response-header__badge">{data.days} days</span>
            <span className="planner-response-header__badge">{data.travelStyle}</span>
            <span className="planner-response-header__badge">{data.pace} pace</span>
          </div>
          <ul className="planner-highlights">
            {data.highlights.map((h, i) => (
              <li key={i}>✦ {h}</li>
            ))}
          </ul>
        </div>

        {/* Summary */}
        <section className="planner-section">
          <h3 className="planner-section__title">Trip Overview</h3>
          <p className="planner-section__text">{data.summary}</p>
        </section>

        {/* Day-by-day itinerary */}
        <section className="planner-section">
          <div className="planner-section__title-row">
            <h3 className="planner-section__title">Day-by-Day Itinerary</h3>
            <div className="planner-expand-btns">
              <button type="button" className="planner-expand-btn" onClick={expandAll}>
                Expand all
              </button>
              <button type="button" className="planner-expand-btn" onClick={collapseAll}>
                Collapse all
              </button>
            </div>
          </div>
          {data.itinerary.map((day, i) => (
            <DayCard
              key={i}
              day={day}
              index={i}
              isOpen={!!openDays[i]}
              onToggle={() => toggleDay(i)}
            />
          ))}
        </section>

        {/* Budget breakdown */}
        <section className="planner-section">
          <h3 className="planner-section__title">Estimated Budget Breakdown</h3>
          <BudgetBreakdown breakdown={data.budgetBreakdown} total={data.budget} />
        </section>

        {/* Hotels */}
        <section className="planner-section">
          <h3 className="planner-section__title">Recommended Accommodation</h3>
          <p className="planner-section__subtitle">Based on your preference: {data.accommodation}</p>
          <div className="planner-hotels">
            {data.hotels.map((h, i) => (
              <HotelCard key={i} hotel={h} />
            ))}
          </div>
        </section>

        {/* Food */}
        <section className="planner-section">
          <h3 className="planner-section__title">Food & Dining Tips</h3>
          <ul className="planner-tip-list">
            {data.foodHighlights.map((tip, i) => (
              <li key={i}><span aria-hidden="true">🍜</span> {tip}</li>
            ))}
          </ul>
        </section>

        {/* Transport */}
        <section className="planner-section">
          <h3 className="planner-section__title">Getting Around</h3>
          <div className="planner-transport">
            <div className="planner-transport__item">
              <strong>✈️ Airport arrival</strong>
              <p>{data.transportInfo.fromAirport}</p>
            </div>
            <div className="planner-transport__item">
              <strong>🚌 Within the city</strong>
              <p>{data.transportInfo.withinCity}</p>
            </div>
            <div className="planner-transport__item">
              <strong>🗺️ Day trips</strong>
              <p>{data.transportInfo.dayTrips}</p>
            </div>
            <div className="planner-transport__item">
              <strong>💳 Money tip</strong>
              <p>{data.transportInfo.moneyTip}</p>
            </div>
          </div>
        </section>

        {/* Safety */}
        <section className="planner-section">
          <h3 className="planner-section__title">Safety Notes</h3>
          <ul className="planner-tip-list planner-tip-list--safety">
            {data.safetyNotes.map((note, i) => (
              <li key={i}><span aria-hidden="true">⚠️</span> {note}</li>
            ))}
          </ul>
        </section>

        {/* Best time note */}
        <section className="planner-section planner-section--footer">
          <p className="planner-section__note">
            <strong>📅 Best time to visit:</strong> {data.bestTimeNote}
          </p>
          <p className="planner-section__generated">
            Generated: {data.generatedAt} · This is a sample itinerary.
            For a personalised, real-time AI plan, connect a backend API key.
          </p>
        </section>

      </div>
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyChat({ onPrompt }) {
  return (
    <div className="planner-empty">
      <div className="planner-empty__icon" aria-hidden="true">✦</div>
      <h2 className="planner-empty__title">Your AI travel planner</h2>
      <p className="planner-empty__sub">
        Fill in the form and click <strong>Plan My Trip</strong> to generate a
        detailed, day-by-day itinerary instantly.
      </p>
      <div className="planner-empty__examples">
        <p className="planner-empty__examples-label">Try an example:</p>
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            className="planner-example-btn"
            onClick={() => onPrompt(p)}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Form field helpers ───────────────────────────────────────────────────────

function Field({ label, hint, children }) {
  return (
    <label className="planner-field">
      <span className="planner-field__label">
        {label}
        {hint && <span className="planner-field__hint"> — {hint}</span>}
      </span>
      {children}
    </label>
  )
}

// ─── Main page component ──────────────────────────────────────────────────────

export default function AiPlanner() {
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState(() => {
    const dest = searchParams.get('destination') ?? ''
    if (!dest) return INITIAL_FORM
    // Resolve proper country name from dataset (e.g. "taiwan" → "Taiwan (China)")
    // falling back to simple capitalisation for unknown slugs.
    const fallback = dest
      .replaceAll('-', ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase())
    const destination = lookupCountry(dest)?.name ?? fallback
    return { ...INITIAL_FORM, destination, budget: '' }
  })
  const [messages, setMessages] = useState([]) // { type: 'user'|'ai'|'error', text?, data? }
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')

  const chatEndRef = useRef(null)

  // Scroll to bottom of chat after new message appears
  useEffect(() => {
    if (messages.length > 0 || isGenerating) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [messages, isGenerating])

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function toggleActivity(id) {
    setForm((prev) => ({
      ...prev,
      activities: prev.activities.includes(id)
        ? prev.activities.filter((a) => a !== id)
        : [...prev.activities, id],
    }))
  }

  function applyExamplePrompt(prompt) {
    setField('freePrompt', prompt)
    // Try to extract destination from prompt
    const match = prompt.match(/(?:to|in)\s+([A-Z][a-zA-Z\s]+?)(?:,|for|$)/i)
    if (match) setField('destination', match[1].trim())
  }

  function buildUserText() {
    const parts = []
    if (form.destination) parts.push(`Destination: ${form.destination}`)
    parts.push(`${form.days} days`)
    parts.push(`Budget: ${form.budget} ${form.currency}`)
    if (form.travelStyle) parts.push(form.travelStyle)
    if (form.pace) parts.push(`${form.pace} pace`)
    if (form.activities.length) {
      const labels = form.activities.map(
        (id) => ACTIVITY_OPTIONS.find((o) => o.id === id)?.label ?? id,
      )
      parts.push(`Interests: ${labels.join(', ')}`)
    }
    if (form.avoid) parts.push(`Avoid: ${form.avoid}`)
    if (form.freePrompt) parts.push(`"${form.freePrompt}"`)
    return parts.join(' · ')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.destination.trim()) {
      setError('Please enter a destination.')
      return
    }
    setError('')

    const userText = buildUserText()
    setMessages((prev) => [...prev, { type: 'user', text: userText }])
    setIsGenerating(true)

    try {
      const result = await generateItinerary(form)
      setMessages((prev) => [...prev, { type: 'ai', data: result }])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          type: 'error',
          text: err.message || 'Something went wrong generating your itinerary. Please try again.',
        },
      ])
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <section className="page planner-page">
      <div className="planner-layout">

        {/* ── Left: Form panel ─────────────────────────────────────────── */}
        <aside className="planner-form-panel">
          <div className="planner-form-card">
            <div className="planner-form-card__head">
              <p className="page-eyebrow">AI Planner</p>
              <h1 className="planner-form-card__title">Plan Your Trip</h1>
            </div>

            <form onSubmit={handleSubmit} className="planner-form" noValidate>

              {/* Destination */}
              <Field label="Destination *">
                <input
                  type="text"
                  value={form.destination}
                  onChange={(e) => setField('destination', e.target.value)}
                  placeholder="e.g. Bali, Japan, Paris, Morocco…"
                  required
                  disabled={isGenerating}
                />
              </Field>

              {/* Days + Budget */}
              <div className="planner-form-row">
                <Field label="Number of days">
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={form.days}
                    onChange={(e) => setField('days', e.target.value)}
                    disabled={isGenerating}
                  />
                </Field>

                <Field label="Total budget">
                  <div className="planner-budget-input">
                    <select
                      value={form.currency}
                      onChange={(e) => setField('currency', e.target.value)}
                      disabled={isGenerating}
                      aria-label="Currency"
                    >
                      {['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY', 'SGD', 'CHF'].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      value={form.budget}
                      onChange={(e) => setField('budget', e.target.value)}
                      disabled={isGenerating}
                    />
                  </div>
                </Field>
              </div>

              {/* Travel style + Pace */}
              <div className="planner-form-row">
                <Field label="Travel style">
                  <select
                    value={form.travelStyle}
                    onChange={(e) => setField('travelStyle', e.target.value)}
                    disabled={isGenerating}
                  >
                    <option value="solo">Solo Explorer</option>
                    <option value="couple">Couple Getaway</option>
                    <option value="family">Family Adventure</option>
                    <option value="friends">Friends Trip</option>
                    <option value="business">Business + Leisure</option>
                  </select>
                </Field>

                <Field label="Pace">
                  <select
                    value={form.pace}
                    onChange={(e) => setField('pace', e.target.value)}
                    disabled={isGenerating}
                  >
                    <option value="relaxed">Relaxed</option>
                    <option value="balanced">Balanced</option>
                    <option value="action">Action-Packed</option>
                  </select>
                </Field>
              </div>

              {/* Activities */}
              <fieldset className="planner-fieldset" disabled={isGenerating}>
                <legend className="planner-field__label">Preferred activities</legend>
                <div className="planner-activity-grid">
                  {ACTIVITY_OPTIONS.map((opt) => (
                    <label
                      key={opt.id}
                      className={`planner-activity-chip${form.activities.includes(opt.id) ? ' planner-activity-chip--on' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={form.activities.includes(opt.id)}
                        onChange={() => toggleActivity(opt.id)}
                        className="sr-only"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Avoid */}
              <Field label="Activities to avoid" hint="optional">
                <input
                  type="text"
                  value={form.avoid}
                  onChange={(e) => setField('avoid', e.target.value)}
                  placeholder="e.g. water sports, spicy food, crowded places"
                  disabled={isGenerating}
                />
              </Field>

              {/* Accommodation */}
              <Field label="Accommodation preference">
                <select
                  value={form.accommodation}
                  onChange={(e) => setField('accommodation', e.target.value)}
                  disabled={isGenerating}
                >
                  <option value="hostel">Hostel / Guesthouse</option>
                  <option value="budget">Budget Hotel</option>
                  <option value="mid">Mid-range Hotel</option>
                  <option value="luxury">Luxury Hotel</option>
                  <option value="resort">Resort & Spa</option>
                  <option value="boutique">Boutique Hotel</option>
                </select>
              </Field>

              {/* Starting city + Date */}
              <div className="planner-form-row">
                <Field label="Starting city" hint="optional">
                  <input
                    type="text"
                    value={form.startingCity}
                    onChange={(e) => setField('startingCity', e.target.value)}
                    placeholder="e.g. London, Sydney"
                    disabled={isGenerating}
                  />
                </Field>

                <Field label="Travel start date" hint="optional">
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setField('startDate', e.target.value)}
                    disabled={isGenerating}
                  />
                </Field>
              </div>

              {/* Free-text prompt */}
              <Field
                label="Custom instructions"
                hint="optional — any extra requests or constraints"
              >
                <textarea
                  rows={3}
                  value={form.freePrompt}
                  onChange={(e) => setField('freePrompt', e.target.value)}
                  placeholder={'e.g. "We love street food and hate tourist traps. Include one cooking class."'}
                  disabled={isGenerating}
                />
              </Field>

              {error && (
                <p className="planner-form-error" role="alert">{error}</p>
              )}

              <button
                type="submit"
                className="planner-submit-btn"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <span className="planner-submit-btn__spinner" aria-hidden="true" />
                    Generating itinerary…
                  </>
                ) : (
                  '✦ Plan My Trip'
                )}
              </button>
            </form>
          </div>
        </aside>

        {/* ── Right: Chat panel ─────────────────────────────────────────── */}
        <div className="planner-chat-panel">
          {messages.length === 0 && !isGenerating ? (
            <EmptyChat onPrompt={applyExamplePrompt} />
          ) : (
            <div className="planner-chat">
              {messages.map((msg, i) => {
                if (msg.type === 'user') return <UserMessage key={i} text={msg.text} />
                if (msg.type === 'ai')   return <AiItinerary key={i} data={msg.data} />
                return (
                  <div key={i} className="planner-message planner-message--ai planner-message--error">
                    <div className="planner-message__avatar" aria-hidden="true">⚠</div>
                    <div className="planner-message__bubble planner-message__bubble--ai">
                      <p className="planner-error-content">{msg.text}</p>
                    </div>
                  </div>
                )
              })}
              {isGenerating && <TypingIndicator />}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

      </div>
    </section>
  )
}
