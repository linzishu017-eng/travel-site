import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import {
  fetchFavorites,
  insertFavorite,
  deleteFavorite,
} from '../services/favoritesService'

const DEFAULT_STATE = { countries: [], attractions: [], hotels: [] }

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState(DEFAULT_STATE)

  // Load from Supabase whenever the logged-in user changes.
  useEffect(() => {
    if (!user) {
      setFavorites(DEFAULT_STATE)
      return
    }
    fetchFavorites(user.id)
      .then(setFavorites)
      .catch(() => {
        // Silently fail — UI will just show empty favorites.
      })
  }, [user?.id])  // eslint-disable-line react-hooks/exhaustive-deps

  // item shapes:
  //   country    → { id, name, slug }
  //   attraction → { id, name, slug }
  //   hotel      → { id, name, attractionSlug, attractionName }
  const toggleFavorite = useCallback(
    (type, item) => {
      if (!user) {
        alert('Please login to save favorites')
        return
      }

      const exists = (favorites[type] ?? []).some((f) => f.id === item.id)

      if (exists) {
        // Optimistic remove
        setFavorites((prev) => ({
          ...prev,
          [type]: (prev[type] ?? []).filter((f) => f.id !== item.id),
        }))
        deleteFavorite(user.id, type, item.id).catch(() => {
          // Revert on failure
          setFavorites((prev) => ({
            ...prev,
            [type]: [...(prev[type] ?? []), item],
          }))
        })
      } else {
        // Optimistic add
        setFavorites((prev) => ({
          ...prev,
          [type]: [...(prev[type] ?? []), item],
        }))
        insertFavorite(user.id, type, item).catch(() => {
          // Revert on failure
          setFavorites((prev) => ({
            ...prev,
            [type]: (prev[type] ?? []).filter((f) => f.id !== item.id),
          }))
        })
      }
    },
    [user, favorites],
  )

  const isFavorite = useCallback(
    (type, id) => (favorites[type] ?? []).some((f) => f.id === id),
    [favorites],
  )

  const removeFavorite = useCallback(
    (type, id) => {
      if (!user) return
      // Optimistic remove
      setFavorites((prev) => ({
        ...prev,
        [type]: (prev[type] ?? []).filter((f) => f.id !== id),
      }))
      deleteFavorite(user.id, type, id).catch(() => {
        // Re-fetch to restore consistent state
        fetchFavorites(user.id).then(setFavorites).catch(() => {})
      })
    },
    [user],
  )

  return (
    <FavoritesContext.Provider
      value={{ favorites, toggleFavorite, isFavorite, removeFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used inside FavoritesProvider')
  return ctx
}
