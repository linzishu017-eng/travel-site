import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, hasSupabase } from '../config/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // role is fetched from the `profiles` table after each sign-in.
  //   null    = not yet determined
  //   'user'  = regular user (default)
  //   'admin' = administrator
  const [role, setRole] = useState(null)
  const [roleLoading, setRoleLoading] = useState(false)

  // ── 1. Auth session listener ────────────────────────────────────────────────
  useEffect(() => {
    if (!hasSupabase()) {
      setLoading(false)
      return
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes (sign-in, sign-out, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  // ── 2. Role fetch — runs whenever the authenticated user changes ────────────
  useEffect(() => {
    if (!hasSupabase() || !user) {
      setRole(null)
      setRoleLoading(false)
      return
    }

    setRoleLoading(true)
    supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        // If no profile row exists yet, default to 'user' (fail secure)
        setRole(data?.role ?? 'user')
        setRoleLoading(false)
      })
      .catch(() => {
        setRole('user')
        setRoleLoading(false)
      })
  }, [user])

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
