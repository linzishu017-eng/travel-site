import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, hasSupabase } from '../config/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [sessionState, setSessionState] = useState(null)
  const [profile, setProfile] = useState(null)
  const user = sessionState?.user ?? null
  const loading = hasSupabase() && sessionState === null
  const role = user && profile?.session === sessionState ? profile.role : null
  const roleLoading = Boolean(user && role === null)

  useEffect(() => {
    if (!hasSupabase()) return
    // Supabase sends INITIAL_SESSION after restoring the session, followed by
    // sign-in, sign-out and refresh events through this same subscription.
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setSessionState({ user: session?.user ?? null })
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!sessionState?.user) return
    let active = true
    async function loadRole() {
      try {
        const { data, error } = await supabase.from('profiles')
          .select('role').eq('id', sessionState.user.id).single()
        const role = !error && data?.role === 'admin' ? 'admin' : 'user'
        if (active) setProfile({ session: sessionState, role })
      } catch {
        if (active) setProfile({ session: sessionState, role: 'user' })
      }
    }
    loadRole()
    return () => { active = false }
  }, [sessionState])

  // ── 3. Auth actions ─────────────────────────────────────────────────────────
  async function signIn(email, password) {
    if (!hasSupabase()) throw new Error('Supabase is not configured.')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  async function signUp(email, password) {
    if (!hasSupabase()) throw new Error('Supabase is not configured.')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
  }

  async function signOut() {
    if (!hasSupabase()) return
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, loading, role, roleLoading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
