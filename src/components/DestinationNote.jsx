import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { hasSupabase, supabase } from '../config/supabase'
import { useAuth } from '../context/AuthContext'
import '../i18n/destinationNote'
import './DestinationNote.css'

function NoteEditor({ countrySlug, userId }) {
  const { t } = useTranslation('destinationNote')
  const [hasNote, setHasNote] = useState(false)
  const [body, setBody] = useState('')
  const [phase, setPhase] = useState('loading')
  const [status, setStatus] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const { data, error } = await supabase.from('destination_notes')
          .select('body').eq('user_id', userId).eq('country_slug', countrySlug).maybeSingle()
        if (error) throw error
        if (active) {
          setHasNote(Boolean(data))
          setBody(data?.body ?? '')
          setPhase('ready')
        }
      } catch {
        if (active) setPhase('readError')
      }
    }
    load()
    return () => { active = false }
  }, [attempt, countrySlug, userId])

  async function save(remove) {
    if (phase !== 'ready') return
    if (remove && !window.confirm(t('confirmNote'))) return
    setPhase('writing')
    setStatus('')
    try {
      const values = { country_slug: countrySlug, user_id: userId, body: body.trim() }
      const query = remove
        ? supabase.from('destination_notes').delete().eq('user_id', userId).eq('country_slug', countrySlug)
        : supabase.from('destination_notes').upsert(values, { onConflict: 'user_id,country_slug' })
      const { error } = await query.select('country_slug').single()
      if (error) throw error
      setHasNote(!remove)
      setBody(remove ? '' : values.body)
      setStatus(remove ? 'removed' : 'saved')
    } catch {
      setStatus('writeError')
    } finally {
      setPhase('ready')
    }
  }

  if (phase === 'loading') return <p role="status">{t('loading')}</p>
  if (phase === 'readError') return (
    <div>
      <p role="alert">{t('readError')}</p>
      <button type="button" onClick={() => { setPhase('loading'); setAttempt(value => value + 1) }}>{t('retry')}</button>
    </div>
  )
  return (
    <form onSubmit={event => { event.preventDefault(); save(false) }}>
      <label>
        {t('onlyYou')}
        <textarea rows={4} maxLength={4000} required disabled={phase === 'writing'} value={body}
          onChange={event => { setBody(event.target.value); setStatus('') }} />
      </label>
      <div className="destination-note__actions">
        <button type="submit" disabled={phase === 'writing' || !body.trim()}>{t('saveNote')}</button>
        {hasNote && <button type="button" disabled={phase === 'writing'} onClick={() => save(true)}>{t('remove')}</button>}
      </div>
      {status && <p role={status === 'writeError' ? 'alert' : 'status'}>{t(status)}</p>}
    </form>
  )
}

export default function DestinationNote({ countrySlug }) {
  const { t } = useTranslation('destinationNote')
  const { user, loading } = useAuth()
  if (!hasSupabase()) return null

  return (
    <section className="info-panel destination-note" aria-labelledby="destination-note-heading">
      <h2 id="destination-note-heading">{t('privateNote')}</h2>
      {loading && <p role="status">{t('loading')}</p>}
      {!loading && (user
        ? <NoteEditor key={user.id} countrySlug={countrySlug} userId={user.id} />
        : <p><Link to="/login" state={{ returnTo: `/country/${countrySlug}` }}>{t('signIn')}</Link> {t('signInReason')}</p>)}
    </section>
  )
}
