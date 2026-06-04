import { Link } from 'react-router-dom'
import { useFavorites } from '../context/FavoritesContext'

function FavSection({ title, items, renderItem }) {
  return (
    <section className="fav-section">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="fav-empty">Nothing saved yet.</p>
      ) : (
        <ul className="fav-list">
          {items.map((item) => renderItem(item))}
        </ul>
      )}
    </section>
  )
}

function FavItem({ to, primary, secondary, onRemove }) {
  return (
    <li className="fav-item">
      <Link to={to} className="fav-item__link">
        <span className="fav-item__name">{primary}</span>
        {secondary && <span className="fav-item__sub">{secondary}</span>}
      </Link>
      <button
        type="button"
        className="fav-item__remove"
        onClick={onRemove}
        aria-label={`Remove ${primary} from favorites`}
      >
        {/* Filled heart — click to un-save */}
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
        </svg>
      </button>
    </li>
  )
}

export default function Favorites() {
  const { favorites, removeFavorite } = useFavorites()
  const totalCount =
    favorites.countries.length +
    favorites.attractions.length +
    favorites.hotels.length

  return (
    <section className="page">
      <div className="page-card page-card--wide">
        <p className="page-eyebrow">Saved</p>
        <h1>My Favorites</h1>
        <p className="page-description">
          {totalCount === 0
            ? 'Start exploring and save your favorite places.'
            : `${totalCount} saved place${totalCount === 1 ? '' : 's'}.`}
        </p>

        <div className="fav-sections">
          <FavSection
            title="Countries"
            items={favorites.countries}
            renderItem={(c) => (
              <FavItem
                key={c.id}
                to={`/country/${c.slug}`}
                primary={c.name}
                onRemove={() => removeFavorite('countries', c.id)}
              />
            )}
          />

          <FavSection
            title="Attractions"
            items={favorites.attractions}
            renderItem={(a) => (
              <FavItem
                key={a.id}
                to={`/attraction/${a.slug}`}
                primary={a.name}
                onRemove={() => removeFavorite('attractions', a.id)}
              />
            )}
          />

          <FavSection
            title="Hotels"
            items={favorites.hotels}
            renderItem={(h) => (
              <FavItem
                key={h.id}
                to={`/attraction/${h.attractionSlug}`}
                primary={h.name}
                secondary={h.attractionName}
                onRemove={() => removeFavorite('hotels', h.id)}
              />
            )}
          />
        </div>
      </div>
    </section>
  )
}
