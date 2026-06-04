import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { FavoritesProvider } from './context/FavoritesContext'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import Globe from './pages/Globe'
import Country from './pages/Country'
import Attraction from './pages/Attraction'
import Admin from './pages/Admin'
import Favorites from './pages/Favorites'
import AiPlanner from './pages/AiPlanner'
import Login from './pages/Login'
import Register from './pages/Register'
import Navbar from './components/Navbar'
import './App.css'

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

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <Navbar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/globe" element={<Globe />} />
              <Route path="/country/:id" element={<Country />} />
              <Route path="/attraction/:id" element={<Attraction />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/ai-planner" element={<AiPlanner />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
