import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const requestedPage = useLocation().state?.returnTo
  const returnTo = typeof requestedPage === 'string' && (
    requestedPage.split('?')[0] === '/travel-offers' || /^\/country\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestedPage)
  ) ? requestedPage : '/'
  const { t } = useTranslation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      navigate(returnTo, { replace: true })
    } catch (err) {
      setError(err.message || t('login.failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page">
      <div className="page-card auth-card">
        <p className="page-eyebrow">{t('login.eyebrow')}</p>
        <h1 className="auth-card__title">{t('login.title')}</h1>
        <p className="auth-card__subtitle">{t('login.subtitle')}</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="auth-form__error">{error}</p>}

          <div className="auth-form__field">
            <label className="auth-form__label" htmlFor="login-email">
              {t('login.emailLabel')}
            </label>
            <input
              id="login-email"
              className="auth-form__input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('login.emailPlaceholder')}
            />
          </div>

          <div className="auth-form__field">
            <label className="auth-form__label" htmlFor="login-password">
              {t('login.passwordLabel')}
            </label>
            <input
              id="login-password"
              className="auth-form__input"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('login.passwordPlaceholder')}
            />
          </div>

          <button
            className="auth-form__submit"
            type="submit"
            disabled={loading}
          >
            {loading ? t('login.signingIn') : t('login.signIn')}
          </button>
        </form>

        <p className="auth-card__footer">
          {t('login.noAccount')}{' '}
          <Link to="/register" state={{ returnTo }} className="auth-card__link">
            {t('login.createOne')}
          </Link>
        </p>
      </div>
    </section>
  )
}
