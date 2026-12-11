import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FavoritesProvider } from './context/FavoritesContext'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import Navbar from './components/Navbar'
import AdminRoute from './components/AdminRoute'
import './App.css'

// Route-level code splitting — loaded only when the route is visited
const Globe      = lazy(() => import('./pages/Globe'))
const Country    = lazy(() => import('./pages/Country'))
const Attraction = lazy(() => import('./pages/Attraction'))
const Admin      = lazy(() => import('./pages/Admin'))
const Favorites  = lazy(() => import('./pages/Favorites'))
const TravelOffers = lazy(() => import('./pages/TravelOffers'))
const AiPlanner  = lazy(() => import('./pages/AiPlanner'))
const MyTrips    = lazy(() => import('./pages/MyTrips'))
const TripDetail = lazy(() => import('./pages/TripDetail'))
const Login         = lazy(() => import('./pages/Login'))
const Register      = lazy(() => import('./pages/Register'))
const ShowcaseCheck = lazy(() => import('./pages/ShowcaseCheck'))

function PageFallback() {
  return (
    <section className="page">
      <div className="page-card">
        <p className="mytrips-status" aria-live="polite">Loading page…</p>
      </div>
    </section>
  )
}

function NotFound() {
  return (
    <section className="page">
      <div className="page-card">
        <p className="page-eyebrow">404</p>
        <h1>Page Not Found</h1>
        <p className="page-description">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          to="/"
          style={{
            display: 'inline-block',
            marginTop: '1.5rem',
            background: 'var(--accent)',
            color: '#fff',
            padding: '10px 24px',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '15px',
          }}
        >
          Back to Home
        </Link>
      </div>
    </section>
  )
}

function RtlHandler() {
  const { i18n } = useTranslation()
  useEffect(() => {
    const lang = (i18n.language || 'en').slice(0, 2)
    document.documentElement.setAttribute('lang', lang)
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
  }, [i18n.language])
  return null
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <RtlHandler />
          <Navbar />
          <main className="app-main">
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/globe" element={<Globe />} />
                <Route path="/country/:id" element={<Country />} />
                <Route path="/attraction/:id" element={<Attraction />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/ai-planner" element={<AiPlanner />} />
                <Route path="/travel-offers" element={<TravelOffers />} />
                <Route path="/my-trips" element={<MyTrips />} />
                <Route path="/my-trips/:id" element={<TripDetail />} />
                <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                {/* Dev tool — not linked from Navbar; visit /showcase-check directly */}
                <Route path="/showcase-check" element={<ShowcaseCheck />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
