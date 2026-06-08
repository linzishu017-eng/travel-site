import { useState } from 'react'
import {
  buildSafeFilename,
  buildTripText,
  copyToClipboard,
  downloadTripJSON,
  downloadTripHTML,
} from '../utils/exportService'

/**
 * TripExportActions
 *
 * Renders a row of export/share buttons for a trip itinerary.
 *
 * Props:
 *   tripData {object} — normalised trip data with at minimum:
 *     { destination, days, budget, travelStyle, transport, interests,
 *       summary, itinerary[], budgetBreakdown[], foodHighlights[],
 *       safetyNotes[], transportInfo{}, bestTimeNote, generatedAt }
 *
 * The component is self-contained — no external state needed.
 */
export default function TripExportActions({ tripData }) {
  const [copyStatus,   setCopyStatus]   = useState(null)  // null | 'copying' | 'copied' | 'error'
  const [fallbackText, setFallbackText] = useState(null)

  const hasItinerary = Array.isArray(tripData?.itinerary) && tripData.itinerary.length > 0

  // ── Empty / disabled state ───────────────────────────────────────────────
  if (!hasItinerary) {
    return (
      <div className="export-bar export-bar--empty">
        <span className="export-bar__label" aria-hidden="true">Export</span>
        <p className="export-empty-msg">
          Generate or open a saved trip before exporting.
        </p>
        <div className="export-btn-group">
          <button type="button" className="export-btn" disabled>Copy Summary</button>
          <button type="button" className="export-btn" disabled>Download JSON</button>
          <button type="button" className="export-btn" disabled>Download HTML</button>
          <button type="button" className="export-btn export-btn--share" disabled>
            Share Link (Coming Soon)
          </button>
        </div>
      </div>
    )
  }

  const filename = buildSafeFilename(tripData.destination, tripData.days)

  // ── Copy handler ─────────────────────────────────────────────────────────
  async function handleCopy() {
    if (copyStatus === 'copying') return
    setCopyStatus('copying')
    setFallbackText(null)

    const text   = buildTripText(tripData)
    const result = await copyToClipboard(text)

    if (result.ok) {
      setCopyStatus('copied')
      setTimeout(() => setCopyStatus(null), 3000)
    } else {
      setCopyStatus('error')
      setFallbackText(result.fallbackText ?? text)
    }
  }

  // ── Download handlers ────────────────────────────────────────────────────
  function handleJSON() { downloadTripJSON(tripData, filename) }
  function handleHTML() { downloadTripHTML(tripData, filename) }

  return (
    <div className="export-bar">
      <span className="export-bar__label" aria-hidden="true">Export</span>

      <div className="export-btn-group">
        {/* Copy summary */}
        <button
          type="button"
          className={`export-btn export-btn--copy${copyStatus === 'copied' ? ' export-btn--ok' : ''}${copyStatus === 'error' ? ' export-btn--err' : ''}`}
          onClick={handleCopy}
          disabled={copyStatus === 'copying'}
          title="Copy plain-text itinerary to clipboard"
        >
          {copyStatus === 'copying' ? 'Copying…' :
           copyStatus === 'copied'  ? '✓ Copied' :
           copyStatus === 'error'   ? 'Copy failed' :
           'Copy Summary'}
        </button>

        {/* Download JSON */}
        <button
          type="button"
          className="export-btn"
          onClick={handleJSON}
          title={`Download ${filename}.json`}
        >
          Download JSON
        </button>

        {/* Download HTML */}
        <button
          type="button"
          className="export-btn"
          onClick={handleHTML}
          title={`Download ${filename}.html`}
        >
          Download HTML
        </button>

        {/* Share placeholder */}
        <button
          type="button"
          className="export-btn export-btn--share"
          disabled
          title="Public sharing not yet available"
        >
          Share Link (Coming Soon)
        </button>
      </div>

      {/* Clipboard fallback textarea */}
      {copyStatus === 'error' && fallbackText && (
        <div className="export-fallback">
          <p className="export-fallback__label">
            Clipboard unavailable — select all and copy the text below:
          </p>
          <textarea
            className="export-fallback__area"
            readOnly
            value={fallbackText}
            rows={10}
            onFocus={(e) => e.target.select()}
            aria-label="Trip summary text — copy manually"
          />
          <button
            type="button"
            className="export-fallback__close"
            onClick={() => { setCopyStatus(null); setFallbackText(null) }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
