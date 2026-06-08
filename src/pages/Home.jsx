import { useTranslation } from 'react-i18next'
import SearchBox from '../components/SearchBox'

export default function Home() {
  const { t } = useTranslation()

  return (
    <section className="page">
      <div className="page-card">
        <p className="page-eyebrow">{t('home.eyebrow')}</p>
        <h1>{t('home.title')}</h1>
        <p className="page-description">{t('home.desc')}</p>

        <div className="home-search">
          <SearchBox variant="home" />
        </div>
      </div>
    </section>
  )
}
