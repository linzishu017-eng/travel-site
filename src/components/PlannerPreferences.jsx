import { useState } from 'react'
import { useTranslation } from 'react-i18next'

const options = {
  currency: ['USD','EUR','GBP','AUD','CAD','JPY','SGD','CHF','MYR','CNY'],
  travelStyle: ['relaxed','balanced','packed','luxury','budget'],
  transport: ['public','walking','driving','mixed'],
  accommodation: ['hostel','budget','mid','luxury','apartment'],
}
const interests = ['food','culture','nature','shopping','museums','nightlife','family','adventure','photography']

function preferences(form = {}) {
  const result = {}
  for (const [key, values] of Object.entries(options)) {
    if (values.includes(form?.[key])) result[key] = form[key]
  }
  if (Array.isArray(form?.interests)) result.interests = interests.filter(value => form.interests.includes(value))
  return result
}

function PreferenceControls({ storageKey, form, onApply }) {
  const { t } = useTranslation()
  const [saved, setSaved] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey))
      return raw && typeof raw === 'object' && !Array.isArray(raw) ? preferences(raw) : null
    } catch { return null }
  })
  const [notice, setNotice] = useState('')
  function update(next) {
    try {
      if (next) localStorage.setItem(storageKey, JSON.stringify(next))
      else localStorage.removeItem(storageKey)
      setSaved(next)
      setNotice(next ? 'saved' : 'cleared')
    } catch { setNotice('unavailable') }
  }
  const messages = { saved: t('tripTools.prefsSaved','Preferences saved on this device.'),
    cleared: t('tripTools.prefsCleared','Saved preferences cleared.'), applied: t('tripTools.prefsApplied','Preferences applied.'),
    unavailable: t('tripTools.storageUnavailable','This browser could not store these preferences.') }
  return <details className="trip-tools">
    <summary>{t('tripTools.preferences','Travel preferences on this device')}</summary>
    <div className="trip-tools__buttons">
      <button type="button" onClick={() => update(preferences(form))}>{t('tripTools.remember','Remember these preferences')}</button>
      {saved && <>
        <button type="button" onClick={() => { onApply(saved); setNotice('applied') }}>{t('tripTools.apply','Use saved preferences')}</button>
        <button type="button" onClick={() => update(null)}>{t('tripTools.forget','Forget preferences')}</button>
      </>}
    </div>
    <small>{t('tripTools.prefsScope','Currency, travel style, transport, accommodation and interests.')}</small>
    {notice && <p role="status">{messages[notice]}</p>}
  </details>
}

export default function PlannerPreferences({ userId, ...props }) {
  const storageKey = 'travel-site:planner-preferences:v1:' + (userId || 'guest')
  return <PreferenceControls key={storageKey} storageKey={storageKey} {...props} />
}
