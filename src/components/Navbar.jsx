import { NavLink, useMatch, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import './discovery.css'
import SearchBox from './SearchBox'
import LanguageSwitcher from './LanguageSwitcher'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, role, signOut } = useAuth()
  const navigate = useNavigate()
  const isHome = useMatch('/')
  const { t } = useTranslation()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <header className="navbar">
      <NavLink to="/" className="navbar__brand">
        Travel Site
      </NavLink>

      <div className={isHome ? 'navbar__search' : 'navbar__search navbar__search--mobile'}>
        <SearchBox variant="navbar" />
      </div>

      <nav className="navbar__links" aria-label={t('discovery.navigation')}>
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
          }
        >
          {t('nav.home')}
        </NavLink>
        <NavLink
          to="/globe"
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
          }
        >
          {t('nav.globe')}
        </NavLink>
        <NavLink
          to="/favorites"
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
          }
        >
          {t('nav.favorites')}
        </NavLink>
        <NavLink
          to="/ai-planner"
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active navbar__link--ai' : 'navbar__link navbar__link--ai'
          }
        >
          {t('nav.aiPlanner')}
        </NavLink>
        {user && (
          <NavLink
            to="/my-trips"
            className={({ isActive }) =>
              isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
            }
          >
            {t('nav.myTrips')}
          </NavLink>
        )}
        {role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
            }
          >
            {t('nav.admin')}
          </NavLink>
        )}

        {user ? (
          <div className="navbar__user">
            <span className="navbar__user-email" title={user.email}>
              {user.email}
            </span>
            <button className="navbar__logout" onClick={handleSignOut}>
              {t('nav.logOut')}
            </button>
          </div>
        ) : (
          <div className="navbar__auth">
            <NavLink
              to="/login"
              className={({ isActive }) =>
                isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
              }
            >
              {t('nav.logIn')}
            </NavLink>
            <NavLink
              to="/register"
              className="navbar__link navbar__link--signup"
            >
              {t('nav.signUp')}
            </NavLink>
          </div>
        )}

        <LanguageSwitcher />
      </nav>
    </header>
  )
}
