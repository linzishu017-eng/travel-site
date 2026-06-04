import { NavLink, useNavigate } from 'react-router-dom'
import SearchBox from './SearchBox'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <header className="navbar">
      <NavLink to="/" className="navbar__brand">
        Travel Site
      </NavLink>

      <div className="navbar__search">
        <SearchBox variant="navbar" />
      </div>

      <nav className="navbar__links" aria-label="Primary navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
          }
        >
          Home
        </NavLink>
        <NavLink
          to="/globe"
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
          }
        >
          Globe
        </NavLink>
        <NavLink
          to="/favorites"
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
          }
        >
          Favorites
        </NavLink>
        <NavLink
          to="/ai-planner"
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active navbar__link--ai' : 'navbar__link navbar__link--ai'
          }
        >
          AI Planner
        </NavLink>
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            isActive ? 'navbar__link navbar__link--active' : 'navbar__link'
          }
        >
          Admin
        </NavLink>

        {user ? (
          <div className="navbar__user">
            <span className="navbar__user-email" title={user.email}>
              {user.email}
            </span>
            <button className="navbar__logout" onClick={handleSignOut}>
              Log out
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
              Log in
            </NavLink>
            <NavLink
              to="/register"
              className="navbar__link navbar__link--signup"
            >
              Sign up
            </NavLink>
          </div>
        )}
      </nav>
    </header>
  )
}
