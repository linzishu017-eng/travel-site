import { useFavorites } from '../context/FavoritesContext'

// type: 'country' | 'attraction' | 'hotel'
// item: the object to persist (id + display/nav fields)
// size: 'md' (default) | 'sm'
export default function FavoriteButton({ type, item, size = 'md' }) {
  const { isFavorite, isFavoriteBusy, toggleFavorite } = useFavorites()
  const saved = isFavorite(type, item.id)

  function handleClick(e) {
    // Stop Link/card click from also firing.
    e.preventDefault()
    e.stopPropagation()
    toggleFavorite(type, item)
  }

  return (
    <button
      type="button"
      className={`fav-btn fav-btn--${size}${saved ? ' fav-btn--saved' : ''}`}
      disabled={isFavoriteBusy(type, item.id)}
      onClick={handleClick}
      aria-label={saved ? `Remove ${item.name} from favorites` : `Add ${item.name} to favorites`}
      aria-pressed={saved}
    >
      {saved ? (
        // Filled heart
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
        </svg>
      ) : (
        // Empty heart
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
        </svg>
      )}
    </button>
  )
}
