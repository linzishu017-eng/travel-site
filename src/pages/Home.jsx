import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import SearchBox from '../components/SearchBox'
import { useFavorites } from '../context/FavoritesContext'
import { recommendCountries } from '../utils/destinationRecommendations'

export default function Home() {
  const { t } = useTranslation()
  const { favorites } = useFavorites()
  const [interest, setInterest] = useState('')
  const recommendations = recommendCountries(favorites, interest)

  return (
    <section className="page">
      <div className="page-card">
        <p className="page-eyebrow">{t('home.eyebrow')}</p>
        <h1>{t('home.title')}</h1>
        <p className="page-description">{t('home.desc')}</p>

        <div className="home-search">
          <SearchBox variant="home" />
        </div>
        <Link className="travel-offers-link" to="/travel-offers">
          {t('offers.title', 'Flights & stays')}
        </Link>

        <section className="destination-discovery" aria-labelledby="discover-heading">
          <h2 id="discover-heading">{t('discovery.heading')}</h2>
          <label className="discovery-filter">
            {t('planner.interestsLabel')}
            <select value={interest} onChange={(event) => setInterest(event.target.value)}>
              <option value="">{t('discovery.fromFavorites')}</option>
              <option value="Nature">{t('planner.interest.nature')}</option>
              <option value="Heritage">{t('planner.interest.culture')}</option>
              <option value="Landmark">{t('discovery.landmarks')}</option>
            </select>
          </label>
          {recommendations.length ? (
            <ul className="discovery-cards">
              {recommendations.map(({ country, example, relatedPlace, relatedCountry }) => (
                <li key={country.slug}>
                  <Link to={`/country/${country.slug}`}>
                    <strong>{country.name}</strong>
                    <span>{example}</span>
                    {relatedPlace ? (
                      <small>{t('discovery.relatedPlace', { place: relatedPlace })}</small>
                    ) : relatedCountry ? (
                      <small>{t('discovery.relatedCountry', { country: relatedCountry })}</small>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t(interest ? 'discovery.emptyFiltered' : 'discovery.chooseInterest')}</p>
          )}
        </section>
      </div>
    </section>
  )
}
