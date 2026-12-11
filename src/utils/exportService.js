// ─── Export Service ───────────────────────────────────────────────────────────
//
// Utility functions for exporting/sharing trip itinerary data.
// No external libraries — pure browser APIs only.

// ─── Filename builder ─────────────────────────────────────────────────────────

/**
 * Build a safe, lowercase, hyphen-separated filename base (no extension).
 * Example: buildSafeFilename('Japan', 5) → 'trip-japan-5-days'
 */
export function buildSafeFilename(destination, days) {
  const slug = String(destination ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')   // strip anything except letters, digits, spaces
    .trim()
    .replace(/\s+/g, '-')           // spaces → hyphens
    .replace(/-{2,}/g, '-')         // collapse double hyphens
    .replace(/^-|-$/g, '')          // trim leading/trailing hyphens
    .slice(0, 30)
  const d = Math.max(1, parseInt(days, 10) || 1)
  return `trip-${slug || 'itinerary'}-${d}-day${d !== 1 ? 's' : ''}`
}

// ─── Plain-text summary ───────────────────────────────────────────────────────

const INTEREST_MAP = {
  food: 'Food', culture: 'Culture', nature: 'Nature', shopping: 'Shopping',
  museums: 'Museums', nightlife: 'Nightlife', family: 'Family-friendly',
  adventure: 'Adventure', photography: 'Photography',
}

/**
 * Build a clean, readable plain-text itinerary string.
 * @param {object} tripData - Normalised trip data (see TripExportActions)
 * @returns {string}
 */
export function buildTripText(tripData) {
  const {
    destination  = '',
    days         = '',
    budget       = '',
    travelStyle  = '',
    transport    = '',
    interests    = [],
    summary      = '',
    itinerary    = [],
    bestTimeNote = '',
    generatedAt  = '',
  } = tripData

  const interestText = interests
    .map((id) => INTEREST_MAP[id] ?? id)
    .join(', ')

  const SEP  = '='.repeat(52)
  const SUB  = '-'.repeat(36)
  const lines = []

  lines.push(`${destination} Trip${days ? ` \u2014 ${days} Days` : ''}`)
  lines.push(SEP)
  if (budget)       lines.push(`Budget:        ${budget}`)
  if (travelStyle)  lines.push(`Travel Style:  ${travelStyle}`)
  if (transport)    lines.push(`Transport:     ${transport}`)
  if (interestText) lines.push(`Interests:     ${interestText}`)
  if (generatedAt)  lines.push(`Generated:     ${generatedAt}`)
  lines.push('')

  if (summary) {
    lines.push('TRIP OVERVIEW')
    lines.push(SUB)
    lines.push(summary)
    lines.push('')
  }

  for (const day of itinerary) {
    lines.push(`DAY ${day.dayNumber} \u2014 ${day.title ?? ''}`)
    lines.push(SUB)
    if (day.morning)       lines.push(`  Morning:      ${day.morning}`)
    if (day.afternoon)     lines.push(`  Afternoon:    ${day.afternoon}`)
    if (day.evening)       lines.push(`  Evening:      ${day.evening}`)
    if (day.meals) {
      const { breakfast, lunch, dinner } = day.meals
      const parts = []
      if (breakfast) parts.push(`B: ${breakfast}`)
      if (lunch)     parts.push(`L: ${lunch}`)
      if (dinner)    parts.push(`D: ${dinner}`)
      if (parts.length) lines.push(`  Meals:        ${parts.join('  |  ')}`)
    }
    if (day.transport)     lines.push(`  Transport:    ${day.transport}`)
    if (day.estimatedCost) lines.push(`  Est. Cost:    ${day.estimatedCost}`)
    if (day.tips)          lines.push(`  Tip:          ${day.tips}`)
    lines.push('')
  }

  if (bestTimeNote) {
    lines.push('BEST TIME TO VISIT')
    lines.push(SUB)
    lines.push(bestTimeNote)
    lines.push('')
  }

  const checks = tripChecksText(tripData)
  if (checks) lines.push(checks)
  return lines.join('\n')
}

function tripChecksText(trip) {
  if (!trip.route && !trip.evidence) return ''
  const lines = ['ROUTE CHECKS AND TRAVEL SOURCES']
  const { weather, transport, season } = trip.evidence ?? {}
  if (trip.evidence?.attractionsSource) lines.push(trip.evidence.attractionsSource)
  if (weather) {
    lines.push('Open-Meteo · ' + [weather.location, weather.status].filter(Boolean).join(' · '))
    for (const d of weather.days ?? []) lines.push(d.date + ' · ' + d.minC + '–' + d.maxC + ' °C' +
      (Number.isFinite(d.rainPct) ? ' · Rain ' + d.rainPct + '%' : ''))
  }
  if (season?.months) lines.push('Seasonal guide · ' + season.months)
  if (transport?.status === 'routed') lines.push('Mapbox sample route · ' + transport.from + ' → ' +
    transport.to + ' · ' + transport.distanceKm + ' km · ' + transport.durationMinutes + ' min')
  for (const day of trip.route?.days ?? []) {
    lines.push('Day ' + day.dayNumber + (day.date ? ' · ' + day.date : '') + ' · ' +
      (day.stops ?? []).map(s => s.name).join(' → '))
    for (const warning of day.warnings ?? []) lines.push(warning)
  }
  return lines.join('\n')
}

// ─── Clipboard ────────────────────────────────────────────────────────────────

/**
 * Copy text to the system clipboard.
 * Returns { ok: true } on success, or { ok: false, fallbackText } when the
 * Clipboard API is unavailable or the user denies permission.
 */
export async function copyToClipboard(text) {
  // Modern async clipboard API
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return { ok: true }
    } catch {
      // fall through to execCommand fallback
    }
  }
  // Legacy execCommand fallback
  try {
    const el = document.createElement('textarea')
    el.value = text
    el.style.cssText = 'position:fixed;opacity:0;pointer-events:none;'
    document.body.appendChild(el)
    el.focus()
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    if (ok) return { ok: true }
  } catch {
    // fall through
  }
  return { ok: false, fallbackText: text }
}

// ─── File download ────────────────────────────────────────────────────────────

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), {
    href:     url,
    download: filename,
    style:    'display:none',
  })
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  // Slight delay so the browser can process the click before revoke
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Trigger a JSON download of the trip data.
 * @param {object} tripData     - Normalised trip data
 * @param {string} baseFilename - Without extension, e.g. 'trip-japan-5-days'
 */
export function downloadTripJSON(tripData, baseFilename) {
  const payload = {
    exportedAt:      new Date().toISOString(),
    destination:     tripData.destination   ?? '',
    days:            tripData.days          ?? null,
    budget:          tripData.budget        ?? null,
    travelStyle:     tripData.travelStyle   ?? null,
    transport:       tripData.transport     ?? null,
    interests:       tripData.interests     ?? [],
    summary:         tripData.summary       ?? '',
    itinerary:       tripData.itinerary     ?? [],
    budgetBreakdown: tripData.budgetBreakdown ?? [],
    foodHighlights:  tripData.foodHighlights  ?? [],
    safetyNotes:     tripData.safetyNotes     ?? [],
    transportInfo:   tripData.transportInfo   ?? {},
    bestTimeNote:    tripData.bestTimeNote    ?? '',
    route:           tripData.route ?? null,
    evidence:        tripData.evidence ?? null,
    source:          tripData.source ?? null,
    generatedAt:     tripData.generatedAt     ?? '',
  }
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `${baseFilename}.json`,
    'application/json',
  )
}

/**
 * Trigger an HTML download of the trip itinerary as a standalone file.
 * @param {object} tripData     - Normalised trip data
 * @param {string} baseFilename - Without extension
 */
export function downloadTripHTML(tripData, baseFilename) {
  triggerDownload(
    buildTripHTML(tripData),
    `${baseFilename}.html`,
    'text/html',
  )
}

// ─── HTML builder ─────────────────────────────────────────────────────────────

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildTripHTML(tripData) {
  const {
    destination    = '',
    days           = '',
    budget         = '',
    travelStyle    = '',
    transport      = '',
    interests      = [],
    summary        = '',
    itinerary      = [],
    budgetBreakdown = [],
    foodHighlights = [],
    safetyNotes    = [],
    transportInfo  = {},
    bestTimeNote   = '',
    generatedAt    = '',
  } = tripData

  const interestText = interests.map((id) => INTEREST_MAP[id] ?? id).join(', ')

  // ── Day cards ────────────────────────────────────────────────────────────
  const daysHtml = itinerary.map((day) => {
    const mealsHtml = day.meals ? `
      <div class="meals">
        <strong>🍽️ Meals</strong>
        <div class="meals-grid">
          <span><b>B:</b> ${esc(day.meals.breakfast ?? '—')}</span>
          <span><b>L:</b> ${esc(day.meals.lunch ?? '—')}</span>
          <span><b>D:</b> ${esc(day.meals.dinner ?? '—')}</span>
        </div>
      </div>` : ''
    const tipHtml  = day.tips ? `<div class="tip">💡 ${esc(day.tips)}</div>` : ''
    const costBadge = day.estimatedCost
      ? `<span class="badge badge-green">Est. ${esc(day.estimatedCost)}</span>`
      : ''
    return `
    <div class="day-card">
      <div class="day-header">
        <span class="day-num">Day ${esc(day.dayNumber)}</span>
        <span class="day-title">${esc(day.title)}</span>
        ${costBadge}
      </div>
      <div class="day-body">
        <div class="tod-grid">
          <div class="tod-block">
            <div class="tod-label">🌅 Morning</div>
            <p>${esc(day.morning)}</p>
          </div>
          <div class="tod-block">
            <div class="tod-label">☀️ Afternoon</div>
            <p>${esc(day.afternoon)}</p>
          </div>
          <div class="tod-block">
            <div class="tod-label">🌙 Evening</div>
            <p>${esc(day.evening)}</p>
          </div>
        </div>
        ${mealsHtml}
        <p class="transport-line">🚌 <strong>Transport:</strong> ${esc(day.transport)}</p>
        ${tipHtml}
      </div>
    </div>`
  }).join('\n')

  // ── Budget table ─────────────────────────────────────────────────────────
  const budgetHtml = budgetBreakdown.length ? `
  <section>
    <h2>Budget Breakdown</h2>
    <p class="budget-total">Total: <strong>${esc(budget)}</strong></p>
    <table>
      <thead><tr><th></th><th>Category</th><th>Amount</th><th>Share</th></tr></thead>
      <tbody>
        ${budgetBreakdown.map((item) => `
        <tr>
          <td>${esc(item.icon)}</td>
          <td>${esc(item.category)}</td>
          <td><strong>${esc(item.amount)}</strong></td>
          <td>${esc(item.percentage)}%</td>
        </tr>
        <tr class="note-row"><td colspan="4">${esc(item.note)}</td></tr>`).join('')}
      </tbody>
    </table>
  </section>` : ''

  // ── Food, safety, transport sections ────────────────────────────────────
  const foodHtml = foodHighlights.length ? `
  <section>
    <h2>Food &amp; Dining Tips</h2>
    <ul>${foodHighlights.map((t) => `<li>🍜 ${esc(t)}</li>`).join('')}</ul>
  </section>` : ''

  const safetyHtml = safetyNotes.length ? `
  <section>
    <h2>Safety Notes</h2>
    <ul class="safety">${safetyNotes.map((n) => `<li>⚠️ ${esc(n)}</li>`).join('')}</ul>
  </section>` : ''

  const hasTransport = transportInfo.fromAirport || transportInfo.withinCity
  const transportHtml = hasTransport ? `
  <section>
    <h2>Getting Around</h2>
    <div class="transport-grid">
      ${transportInfo.fromAirport ? `<div class="t-item"><strong>✈️ Airport arrival</strong><p>${esc(transportInfo.fromAirport)}</p></div>` : ''}
      ${transportInfo.withinCity  ? `<div class="t-item"><strong>🚌 Within the city</strong><p>${esc(transportInfo.withinCity)}</p></div>` : ''}
      ${transportInfo.dayTrips    ? `<div class="t-item"><strong>🗺️ Day trips</strong><p>${esc(transportInfo.dayTrips)}</p></div>` : ''}
      ${transportInfo.moneyTip    ? `<div class="t-item"><strong>💳 Money tip</strong><p>${esc(transportInfo.moneyTip)}</p></div>` : ''}
    </div>
  </section>` : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(destination)} Trip${days ? ` — ${esc(days)} Days` : ''}</title>
  <style>
    *,*::before,*::after{box-sizing:border-box}
    body{font-family:system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.65;
         color:#111827;background:#f8fafc;margin:0;padding:0}
    .wrap{max-width:860px;margin:0 auto;padding:28px 20px 60px}
    h1{font-size:26px;font-weight:800;color:#fff;margin:0 0 4px}
    h2{font-size:17px;font-weight:700;color:#111827;margin:0 0 14px;
       border-bottom:2px solid #e5e7eb;padding-bottom:6px}
    section{background:#fff;border:1px solid #e5e7eb;border-radius:12px;
            padding:20px 24px;margin-bottom:18px}
    .hero{background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;
          border-radius:12px;padding:28px;margin-bottom:20px}
    .sub{font-size:14px;color:rgba(255,255,255,.8);margin:0}
    .badges{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
    .badge{font-size:12px;font-weight:500;padding:3px 10px;border-radius:20px;display:inline-block}
    .badge-meta{background:rgba(255,255,255,.2);color:#fff}
    .badge-budget{background:rgba(255,255,255,.25);color:#fff}
    .badge-interest{background:rgba(255,255,255,.15);color:#fff}
    .badge-green{background:#d1fae5;color:#065f46}
    .summary{color:#374151;font-size:14px;line-height:1.7;margin:0}
    .day-card{border:1px solid #e5e7eb;border-radius:10px;margin-bottom:12px;overflow:hidden}
    .day-header{display:flex;align-items:center;gap:12px;padding:12px 16px;
                background:#f9fafb;flex-wrap:wrap}
    .day-num{background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;
             font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;flex-shrink:0}
    .day-title{font-weight:600;font-size:14px;flex:1}
    .day-body{padding:16px}
    .tod-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:14px}
    @media(max-width:600px){.tod-grid{grid-template-columns:1fr}}
    .tod-block{background:#fafafa;border:1px solid #e5e7eb;border-radius:8px;padding:10px 12px}
    .tod-label{font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:4px}
    .tod-block p{font-size:13px;color:#374151;margin:0}
    .meals{background:#f9fafb;border-radius:8px;padding:10px 14px;margin-bottom:10px}
    .meals-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;
                font-size:13px;color:#374151;margin-top:6px}
    @media(max-width:600px){.meals-grid{grid-template-columns:1fr}}
    .transport-line{font-size:13px;color:#374151;margin:0 0 8px}
    .tip{font-size:13px;color:#6b7280;background:#f9fafb;
         border-left:3px solid #7c3aed;padding:8px 12px;border-radius:0 6px 6px 0}
    .budget-total{font-size:15px;color:#111827;margin-bottom:14px}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th{text-align:left;color:#6b7280;font-size:11px;text-transform:uppercase;
       padding:4px 8px;border-bottom:1px solid #e5e7eb}
    td{padding:6px 8px;color:#374151}
    .note-row td{font-size:12px;color:#9ca3af;padding-bottom:10px}
    ul{margin:0;padding-left:20px}
    li{margin-bottom:6px;font-size:14px;color:#374151}
    .safety li{color:#92400e}
    .transport-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    @media(max-width:600px){.transport-grid{grid-template-columns:1fr}}
    .t-item{background:#fafafa;border:1px solid #e5e7eb;border-radius:8px;
            font-size:13px;padding:12px}
    .t-item strong{display:block;margin-bottom:4px;color:#111827}
    .t-item p{margin:0;color:#374151}
    .footer-note{font-size:14px;line-height:1.6;color:#111827;margin:0 0 8px}
    .gen-note{font-size:12px;color:#9ca3af;margin:0}
  </style>
</head>
<body>
<div class="wrap">

  <div class="hero">
    <h1>${esc(destination)}${days ? ` &mdash; ${esc(days)} Days` : ''}</h1>
    <div class="badges">
      ${days        ? `<span class="badge badge-meta">${esc(days)} days</span>` : ''}
      ${travelStyle ? `<span class="badge badge-meta">${esc(travelStyle)}</span>` : ''}
      ${budget      ? `<span class="badge badge-budget">${esc(budget)}</span>` : ''}
      ${transport   ? `<span class="badge badge-meta">${esc(transport)}</span>` : ''}
      ${interestText ? `<span class="badge badge-interest">${esc(interestText)}</span>` : ''}
    </div>
  </div>

  ${summary ? `
  <section>
    <h2>Trip Overview</h2>
    <p class="summary">${esc(summary)}</p>
  </section>` : ''}

  ${itinerary.length ? `
  <section>
    <h2>Day-by-Day Itinerary</h2>
    ${daysHtml}
  </section>` : ''}

  ${budgetHtml}
  ${foodHtml}
  ${transportHtml}
  ${safetyHtml}

  <section>
    ${tripData.route || tripData.evidence ? `<pre style="white-space:pre-wrap">${esc(tripChecksText(tripData))}</pre>` : ''}
    ${bestTimeNote ? `<p class="footer-note">📅 <strong>Best time to visit:</strong> ${esc(bestTimeNote)}</p>` : ''}
    <p class="gen-note">Generated: ${esc(generatedAt)}</p>
    <p class="gen-note">Exported from Travel Site AI Planner</p>
  </section>

</div>
</body>
</html>`
}
