import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { signUp } = useAuth()
  const returnTo = useLocation().state?.returnTo
  const { t } = useTranslation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (password !== confirm) {
      setError(t('register.mismatch'))
      return
    }
    if (password.length < 6) {
      setError(t('register.tooShort'))
      return
    }

    setLoading(true)
    try {
      await signUp(email, password)
      setDone(true)
    } catch (err) {
      const msg = err.message || ''
      const code = err.code || ''
      const msgLower = msg.toLowerCase()

      if (
        // Supabase free-plan email rate limit (3 emails/hour on default SMTP)
        msgLower.includes('email rate limit exceeded') ||
        msgLower.includes('over_email_send_rate_limit') ||
        code === 'over_email_send_rate_limit'
      ) {
        setError(t('register.rateLimit'))
      } else if (
        // Email already in use — only surfaced when email confirmation is OFF
        msgLower.includes('user already registered') ||
        msgLower.includes('already been registered') ||
        msgLower.includes('already registered') ||
        code === 'user_already_exists'
      ) {
        setError(t('register.duplicateEmail'))
      } else if (
        // Supabase "Allow new users to sign up" toggle is OFF in the dashboard.
        // Fix: Supabase Dashboard → Authentication → Settings →
        //      "Allow new users to sign up" → enable it.
        msgLower.includes('signups not allowed') ||
        msgLower.includes('signup is disabled') ||
        msgLower.includes('signup disabled') ||
        code === 'signup_disabled'
      ) {
        setError(t('register.signupDisabled'))
      } else if (
        // Invalid email format rejected by Supabase
        msgLower.includes('invalid email') ||
        msgLower.includes('invalid format') ||
        msgLower.includes('is not valid') ||
        msgLower.includes('email address is invalid') ||
        code === 'invalid_email'
      ) {
        setError(t('register.invalidEmail'))
      } else if (
        // Password too weak (Supabase password policy)
        msgLower.includes('password should be') ||
        msgLower.includes('password is too weak') ||
        msgLower.includes('is too weak') ||
        code === 'weak_password'
      ) {
        setError(t('register.weakPassword'))
      } else {
        setError(msg || t('register.failed'))
      }
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <section className="page">
        <div className="page-card auth-card">
          <p className="page-eyebrow">{t('register.doneEyebrow')}</p>
          <h1 className="auth-card__title">{t('register.doneTitle')}</h1>
          <p className="auth-card__subtitle">
            {t('register.donePre')} <strong>{email}</strong>
            {t('register.doneMid')}{' '}
            <Link to="/login" state={{ returnTo }} className="auth-card__link">
              {t('register.doneLogIn')}
            </Link>
            {t('register.donePost')}
          </p>
          <p className="auth-card__subtitle" style={{ marginTop: '0.75rem', opacity: 0.7 }}>
            {t('register.doneSpam')}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-card auth-card">
        <p className="page-eyebrow">{t('register.eyebrow')}</p>
        <h1 className="auth-card__title">{t('register.title')}</h1>
        <p className="auth-card__subtitle">{t('register.subtitle')}</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="auth-form__error">{error}</p>}

          <div className="auth-form__field">
            <label className="auth-form__label" htmlFor="reg-email">
              {t('register.emailLabel')}
            </label>
            <input
              id="reg-email"
              className="auth-form__input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('register.emailPlaceholder')}
            />
          </div>

          <div className="auth-form__field">
            <label className="auth-form__label" htmlFor="reg-password">
              {t('register.passwordLabel')}
            </label>
            <input
              id="reg-password"
              className="auth-form__input"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('register.passwordPlaceholder')}
            />
          </div>

          <div className="auth-form__field">
            <label className="auth-form__label" htmlFor="reg-confirm">
              {t('register.confirmLabel')}
            </label>
            <input
              id="reg-confirm"
              className="auth-form__input"
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder={t('register.confirmPlaceholder')}
            />
          </div>

          <button
            className="auth-form__submit"
            type="submit"
            disabled={loading}
          >
            {loading ? t('register.creating') : t('register.create')}
          </button>
        </form>

        <p className="auth-card__footer">
          {t('register.hasAccount')}{' '}
          <Link to="/login" state={{ returnTo }} className="auth-card__link">
            {t('register.signIn')}
          </Link>
        </p>
      </div>
    </section>
  )
}
