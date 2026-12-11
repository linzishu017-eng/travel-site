import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { fetchFavorites, insertFavorite, deleteFavorite } from '../services/favoritesService'

const DEFAULT_STATE = { countries: [], attractions: [], hotels: [] }
const FavoritesContext = createContext(null)

function withFavorite(items, type, item, present) {
  const remaining = items[type].filter((favorite) => String(favorite.id) !== String(item.id))
  return { ...items, [type]: present ? [...remaining, item] : remaining }
}

export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const session = useMemo(() => ({ userId, pending: new Set() }), [userId])
  const [snapshot, setSnapshot] = useState(null)
  const ready = snapshot?.session === session
  const favorites = ready ? snapshot.items : DEFAULT_STATE

  useEffect(() => {
    if (!session.userId) return
    let active = true
    fetchFavorites(session.userId)
      .then((items) => { if (active) setSnapshot({ session, items }) })
      .catch(() => { if (active) setSnapshot({ session, items: DEFAULT_STATE }) })
    return () => { active = false }
  }, [session])

  const changeFavorite = useCallback(async (type, item, present) => {
    if (!session.userId) {
      alert('Please login to save favorites')
      return
    }
    const key = JSON.stringify([type, String(item.id)])
    if (!ready || session.pending.has(key)) return
    session.pending.add(key)

    const update = (keep) => setSnapshot((current) =>
      current?.session === session
        ? { session, items: withFavorite(current.items, type, item, keep) }
        : current,
    )
    update(present)
    try {
      if (present) await insertFavorite(session.userId, type, item)
      else await deleteFavorite(session.userId, type, item.id)
    } catch {
      update(!present)
    } finally {
      session.pending.delete(key)
      setSnapshot((current) => current?.session === session ? { ...current } : current)
    }
  }, [ready, session])

  const findFavorite = (type, id) =>
    (favorites[type] ?? []).find((favorite) => String(favorite.id) === String(id))
  const isFavorite = (type, id) => Boolean(findFavorite(type, id))
  const isFavoriteBusy = (type, id) =>
    Boolean(userId) && (!ready || session.pending.has(JSON.stringify([type, String(id)])))
  const toggleFavorite = (type, item) => {
    const existing = findFavorite(type, item.id)
    return changeFavorite(type, existing ?? item, !existing)
  }
  const removeFavorite = (type, id) => {
    const existing = findFavorite(type, id)
    if (existing) return changeFavorite(type, existing, false)
  }

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite, isFavoriteBusy, removeFavorite }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used inside FavoritesProvider')
  return ctx
}
