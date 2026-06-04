import SearchBox from '../components/SearchBox'

export default function Home() {
  return (
    <section className="page">
      <div className="page-card">
        <p className="page-eyebrow">Overview</p>
        <h1>Travel Dashboard</h1>
        <p className="page-description">
          Plan destinations, explore places, and keep your travel tools organized
          from one simple dashboard.
        </p>

        <div className="home-search">
          <SearchBox variant="home" />
        </div>
      </div>
    </section>
  )
}
