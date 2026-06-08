/**
 * Phase 25H: Premium Country Showcase Checklist
 *
 * Dev tool page accessible at /showcase-check.
 * Not linked from the Navbar — visit directly via URL.
 * Shows hero image status and attraction image coverage for all 32 Tier 1
 * premium countries to verify portfolio / GitHub presentation quality.
 */

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { runShowcaseValidation } from '../utils/showcaseValidation'

// ── Status colours ─────────────────────────────────────────────────────────

const STATUS_COLOR = {
  ok:          '#16a34a',
  placeholder: '#d97706',
  derived:     '#9ca3af',
  bad:         '#dc2626',
  missing:     '#dc2626',
}

const STATUS_LABEL = {
  ok:          '✓ ok',
  placeholder: '◐ placeholder',
  derived:     '○ derived',
  bad:         '✗ bad',
  missing:     '✗ missing',
}

// ── Stat card ─────────────────────────────────────────────────────────────

function StatCard({ value, label, bg, border, color }) {
  return (
    <div
      style={{
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 8,
        padding: '12px 20px',
        minWidth: 100,
      }}
    >
      <div style={{ fontSize: 24, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{label}</div>
    </div>
  )
}

// ── Detail badge ──────────────────────────────────────────────────────────

function DetailBadge({ d }) {
  return (
    <span
      title={d.note}
      style={{
        background: '#fff',
        border: `1px solid ${STATUS_COLOR[d.status]}`,
        borderRadius: 4,
        color: STATUS_COLOR[d.status],
        cursor: 'help',
        display: 'inline-block',
        fontSize: 11,
        padding: '2px 7px',
      }}
    >
      {d.slug}
    </span>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────

export default function ShowcaseCheck() {
  const [expandedSlug, setExpandedSlug] = useState(null)

  // Always compute — hooks must be called unconditionally.
  const results  = useMemo(() => runShowcaseValidation(), [])

  const heroOk         = results.filter((r) => r.hero.status === 'ok').length
  const totalImages    = results.reduce((s, r) => s + r.attractionsWithImage, 0)
  const totalPlaceholder = results.reduce((s, r) => s + r.attractionsWithPlaceholder, 0)
  const totalDerived   = results.reduce((s, r) => s + r.attractionsMissing, 0)
  const totalBad       = results.reduce((s, r) => s + r.attractionsBad + (r.hero.status === 'bad' ? 1 : 0), 0)

  function toggle(slug) {
    setExpandedSlug((prev) => (prev === slug ? null : slug))
  }

  const th = {
    padding: '10px 12px',
    textAlign: 'left',
    fontSize: 12,
    fontWeight: 700,
    color: '#475569',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    borderBottom: '2px solid #e2e8f0',
    background: '#f8fafc',
  }

  return (
    <section className="page">
      <div className="page-card page-card--wide">
        <p className="page-eyebrow">Dev Tool · Phase 25H</p>
        <h1 style={{ marginBottom: 4 }}>Premium Country Showcase Check</h1>
        <p style={{ color: '#64748b', marginBottom: 20, fontSize: 14 }}>
          Image coverage for {results.length} Tier 1 travel countries.
          Hover attraction badges to see status notes.
        </p>

        {/* Summary stats */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
          <StatCard
            value={`${heroOk}/${results.length}`}
            label="Hero images OK"
            bg="#f0fdf4" border="#bbf7d0" color="#16a34a"
          />
          <StatCard
            value={totalImages}
            label="Attraction images"
            bg="#eff6ff" border="#bfdbfe" color="#2563eb"
          />
          <StatCard
            value={totalPlaceholder}
            label="Category placeholders"
            bg="#fffbeb" border="#fde68a" color="#d97706"
          />
          <StatCard
            value={totalDerived}
            label="Derived (no entry)"
            bg="#f8fafc" border="#e2e8f0" color="#64748b"
          />
          {totalBad > 0 ? (
            <StatCard
              value={totalBad}
              label="Bad URLs"
              bg="#fef2f2" border="#fecaca" color="#dc2626"
            />
          ) : (
            <StatCard
              value="0"
              label="Bad URLs"
              bg="#f0fdf4" border="#bbf7d0" color="#16a34a"
            />
          )}
        </div>

        {/* Country table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                <th style={th}>Country</th>
                <th style={{ ...th, textAlign: 'center' }}>Hero</th>
                <th style={{ ...th, textAlign: 'center' }}>Attractions</th>
                <th style={{ ...th, textAlign: 'center' }}>Image</th>
                <th style={{ ...th, textAlign: 'center' }}>Placeholder</th>
                <th style={{ ...th, textAlign: 'center' }}>No Entry</th>
                <th style={th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <>
                  <tr
                    key={r.slug}
                    onClick={() => toggle(r.slug)}
                    style={{
                      background: i % 2 === 0 ? '#fff' : '#f8fafc',
                      borderBottom: '1px solid #f1f5f9',
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>
                      {r.name}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                      <span
                        title={r.hero.note}
                        style={{
                          color: STATUS_COLOR[r.hero.status],
                          fontWeight: 700,
                          cursor: 'help',
                        }}
                      >
                        {STATUS_LABEL[r.hero.status] ?? r.hero.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'center', color: '#64748b' }}>
                      {r.attractionCount}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'center', color: STATUS_COLOR.ok, fontWeight: 600 }}>
                      {r.attractionsWithImage || '—'}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'center', color: STATUS_COLOR.placeholder }}>
                      {r.attractionsWithPlaceholder || '—'}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'center', color: STATUS_COLOR.derived }}>
                      {r.attractionsMissing || '—'}
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <Link
                        to={`/country/${r.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: 'var(--accent)', marginRight: 10, fontWeight: 600 }}
                      >
                        View →
                      </Link>
                      <span style={{ color: '#94a3b8', fontSize: 11 }}>
                        {expandedSlug === r.slug ? '▲' : '▼'}
                      </span>
                    </td>
                  </tr>

                  {expandedSlug === r.slug ? (
                    <tr key={`${r.slug}-expanded`}>
                      <td
                        colSpan={7}
                        style={{
                          background: '#f0f9ff',
                          borderBottom: '2px solid #bfdbfe',
                          padding: '12px 24px',
                        }}
                      >
                        <div style={{ marginBottom: 8, fontSize: 12, color: '#64748b' }}>
                          <strong>Hero:</strong> {r.hero.note}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                          {r.details.map((d) => (
                            <DetailBadge key={d.slug} d={d} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </>
              ))}
            </tbody>
          </table>
        </div>

        <p style={{ marginTop: 24, fontSize: 12, color: '#94a3b8' }}>
          Route: <code>/showcase-check</code> — not linked from Navbar.
          Data sources: COUNTRY_HERO_IMAGES, ATTRACTION_IMAGE_FALLBACKS,
          PREMIUM_COUNTRIES.
        </p>
      </div>
    </section>
  )
}
