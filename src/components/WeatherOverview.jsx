import { useEffect, useState } from 'react'
import { fetchCapitalWeather } from '../services/weatherService'

// WMO weather code → emoji
function getWeatherEmoji(code) {
  if (code === 0)  return '☀️'
  if (code <= 3)   return '⛅'
  if (code <= 48)  return '🌫️'
  if (code <= 55)  return '🌦️'
  if (code <= 65)  return '🌧️'
  if (code <= 75)  return '❄️'
  if (code <= 82)  return '🌧️'
  return '⛈️'
}

// WMO weather code → i18n key (under 'country' namespace)
function getConditionKey(code) {
  if (code === 0)  return 'weatherCodeClear'
  if (code <= 3)   return 'weatherCodePartlyCloudy'
  if (code <= 48)  return 'weatherCodeFoggy'
  if (code <= 55)  return 'weatherCodeDrizzle'
  if (code <= 65)  return 'weatherCodeRainy'
  if (code <= 75)  return 'weatherCodeSnowy'
  if (code <= 82)  return 'weatherCodeShowers'
  return 'weatherCodeThunderstorm'
}

// Travel summary key + visual modifier class
function getSummaryInfo(temperature, precipitation, weathercode) {
  const isRainy = precipitation > 50 || (weathercode >= 51 && weathercode <= 82)
  if (temperature > 35) return { key: 'weatherHydrate',    mod: 'hot' }
  if (temperature < 5)  return { key: 'weatherWarm',       mod: 'cold' }
  if (isRainy)          return { key: 'weatherUmbrella',   mod: 'rain' }
  return                       { key: 'weatherSightseeing', mod: 'good' }
}

export default function WeatherOverview({ capital, t }) {
  return <CapitalWeather key={capital || ''} capital={capital} t={t} />
}

function CapitalWeather({ capital, t }) {
  // An unresolved request has no value; null represents a completed request without data.
  const [weather, setWeather] = useState(undefined)

  useEffect(() => {
    if (!capital) return
    let cancelled = false

    fetchCapitalWeather(capital)
      .then((data) => {
        if (!cancelled) setWeather(data ?? null)
      })
      .catch(() => {
        if (!cancelled) setWeather(null)
      })

    return () => { cancelled = true }
  }, [capital])

  return (
    <section className="weather-overview" aria-label={capital ? `Weather in ${capital}` : 'Weather overview'}>
      <h2 className="weather-overview__heading">{t('country.weatherHeading')}</h2>

      {!capital ? (
        <p className="weather-overview__notice">{t('country.weatherNoCapital')}</p>
      ) : weather === undefined ? (
        <p className="panel-placeholder">{t('country.weatherLoading')}</p>
      ) : !weather ? (
        <p className="weather-overview__notice">{t('country.weatherError')}</p>
      ) : (
        <>
          <p className="weather-overview__location">
            {t('country.weatherCapital', { capital })}
          </p>
          <div className="weather-overview__card">
            <span className="weather-overview__emoji" aria-hidden="true">
              {getWeatherEmoji(weather.weathercode)}
            </span>
            <div className="weather-overview__primary">
              <span className="weather-overview__temp">{weather.temperature}°C</span>
              <span className="weather-overview__condition">
                {t(`country.${getConditionKey(weather.weathercode)}`)}
              </span>
            </div>
            <div className="weather-overview__meta">
              <span className="weather-overview__meta-item">
                <span aria-hidden="true">💨</span>
                {weather.windspeed}&nbsp;km/h
              </span>
              <span className="weather-overview__meta-item">
                <span aria-hidden="true">🌧</span>
                {weather.precipitation}%
              </span>
            </div>
          </div>
          {(() => {
            const { key, mod } = getSummaryInfo(
              weather.temperature,
              weather.precipitation,
              weather.weathercode,
            )
            return (
              <p className={`weather-overview__summary weather-overview__summary--${mod}`}>
                {t(`country.${key}`)}
              </p>
            )
          })()}
        </>
      )}
    </section>
  )
}
