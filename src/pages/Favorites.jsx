import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useFavorites } from '../context/FavoritesContext'

function FavSection({ title, items, renderItem }) {
  const { t } = useTranslation()
  return (
    <section className="fav-section">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="fav-empty">{t('favorites.nothingSaved')}</p>
      ) : (
        <ul className="fav-list">
          {items.map((item) => renderItem(item))}
        </ul>
      )}
    </section>
  )
}

function FavItem({ to, primary, secondary, onRemove }) {
  const { t } = useTranslation()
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
        aria-label={t('favorites.removeAria', { name: primary })}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
        </svg>
      </button>
    </li>
  )
}

export default function Favorites() {
  const { favorites, removeFavorite } = useFavorites()
  const { t } = useTranslation()

  const totalCount =
    favorites.countries.length +
    favorites.attractions.length +
    favorites.hotels.length

  return (
    <section className="page">
      <div className="page-card page-card--wide">
        <p className="page-eyebrow">{t('favorites.eyebrow')}</p>
        <h1>{t('favorites.title')}</h1>
        <p className="page-description">
          {totalCount === 0
            ? t('favorites.emptyDesc')
            : t('favorites.savedCount', { count: totalCount })}
        </p>

        <div className="fav-sections">
          <FavSection
            title={t('favorites.countries')}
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
            title={t('favorites.attractions')}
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
            title={t('favorites.hotels')}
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
