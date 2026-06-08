import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * AdminRoute — wraps any route that requires admin role.
 *
 * Behaviour:
 *   - While auth or role is loading  → shows "Checking permissions…"
 *   - Not logged in or role !== 'admin' → silently redirects to /
 *   - role === 'admin'               → renders children
 *
 * Usage (in App.jsx):
 *   <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
 *
 * Database requirement:
 *   Needs a `profiles` table with a `role` column in Supabase.
 *   See README.md → "Admin role setup" for the SQL.
 */
export default function AdminRoute({ children }) {
  const { user, loading, role, roleLoading } = useAuth()

  // Wait until both auth session and role are resolved
  if (loading || roleLoading) {
    return (
      <section className="page">
        <div className="page-card">
          <p className="mytrips-status" aria-live="polite">
            Checking permissions…
          </p>
        </div>
      </section>
    )
  }

  // Not authenticated or not an admin → redirect home (fail secure)
  if (!user || role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
