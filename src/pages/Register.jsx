import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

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
      setError('Passwords do not match.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      await signUp(email, password)
      // Supabase may require email confirmation; show a message instead of
      // redirecting to avoid a blank authenticated state.
      setDone(true)
    } catch (err) {
      const msg = err.message || ''
      if (msg.toLowerCase().includes('email rate limit exceeded')) {
        setError(
          'Too many signup emails were sent. Please wait and try again later, or use another test account.'
        )
      } else {
        setError(msg || 'Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <section className="page">
        <div className="page-card auth-card">
          <p className="page-eyebrow">Almost there</p>
          <h1 className="auth-card__title">Check your inbox</h1>
          <p className="auth-card__subtitle">
            We sent a confirmation link to <strong>{email}</strong>. Click it to
            activate your account, then{' '}
            <Link to="/login" className="auth-card__link">
              log in
            </Link>
            .
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-card auth-card">
        <p className="page-eyebrow">Get started</p>
        <h1 className="auth-card__title">Create an account</h1>
        <p className="auth-card__subtitle">
          Join Travel Site to save favourites and plan trips.
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="auth-form__error">{error}</p>}

          <div className="auth-form__field">
            <label className="auth-form__label" htmlFor="reg-email">
              Email address
            </label>
            <input
              id="reg-email"
              className="auth-form__input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="auth-form__field">
            <label className="auth-form__label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              className="auth-form__input"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </div>

          <div className="auth-form__field">
            <label className="auth-form__label" htmlFor="reg-confirm">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              className="auth-form__input"
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat password"
            />
          </div>

          <button
            className="auth-form__submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-card__footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-card__link">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  )
}
