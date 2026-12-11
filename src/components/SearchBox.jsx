import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { search } from '../services/searchService'

const TYPE_KEYS = {
  country: 'favorites.countries', region: 'country.regionsHeading',
  attraction: 'favorites.attractions', hotel: 'favorites.hotels',
}

// variant: 'navbar' | 'home'
export default function SearchBox({ variant = 'navbar', onNavigate }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const debounceRef = useRef(null)
  const requestRef = useRef(0)
  const listId = useId()
  const { t, i18n } = useTranslation()
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  // Close dropdown when clicking outside
  useEffect(() => {
    function handlePointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  useEffect(() => () => {
    requestRef.current += 1
    clearTimeout(debounceRef.current)
  }, [])

  useEffect(() => {
    if (isOpen && activeIndex >= 0) {
      document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex, isOpen, listId])

  function handleChange(e) {
    const value = e.target.value
    const requestId = ++requestRef.current
    setQuery(value)
    setResults([])
    setActiveIndex(-1)

    clearTimeout(debounceRef.current)

    if (value.trim().length < 2) {
      setIsOpen(false)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setIsOpen(true)

    debounceRef.current = setTimeout(async () => {
      const data = await search(value, i18n.language)
      if (requestId !== requestRef.current) return
      setResults(data)
      setIsLoading(false)
    }, 300)
  }

  function handleClear() {
    requestRef.current += 1
    clearTimeout(debounceRef.current)
    setQuery('')
    setResults([])
    setIsOpen(false)
    setIsLoading(false)
    setActiveIndex(-1)
    inputRef.current?.focus()
  }

  function navigateTo(url) {
    requestRef.current += 1
    clearTimeout(debounceRef.current)
    setIsLoading(false)
    setQuery('')
    setResults([])
    setIsOpen(false)
    setActiveIndex(-1)
    onNavigate?.()
    navigate(url)
  }

  function handleKeyDown(e) {
    if (e.nativeEvent.isComposing) return
    if (!isOpen && e.key === 'ArrowDown' && results.length) {
      e.preventDefault()
      setIsOpen(true)
      setActiveIndex(0)
      return
    }
    if (!isOpen) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const selected = results[Math.max(0, activeIndex)]
      if (selected) navigateTo(selected.url)
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
    }
  }

  const showEmpty = isOpen && !isLoading && query.trim().length >= 2 && results.length === 0

  return (
    <div
      className={`search-box search-box--${variant}`}
      ref={containerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false)
          setActiveIndex(-1)
        }
      }}
    >
      <div className="search-box__input-row">
        <span className="search-box__icon" aria-hidden="true">
          {isLoading ? (
            <span className="search-spinner" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" strokeWidth="1.75" />
              <path d="M13.5 13.5L17.5 17.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          )}
        </span>

        <input
          ref={inputRef}
          type="search"
          className="search-box__input"
          placeholder={t('discovery.search')}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim().length >= 2) setIsOpen(true)
          }}
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label={t('discovery.search')}
          aria-autocomplete="list"
          aria-controls={isOpen ? listId : undefined}
          aria-activedescendant={isOpen && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          autoComplete="off"
          spellCheck={false}
        />

        {query && (
          <button
            type="button"
            className="search-box__clear"
            onClick={handleClear}
            aria-label={t('discovery.clear')}
          >
            ×
          </button>
        )}
      </div>

      {isOpen && (
        <div className="search-dropdown">
          {isLoading && (
            <div className="search-dropdown__status" role="status">
              {t('discovery.searching')}
            </div>
          )}

          {showEmpty && (
            <div className="search-dropdown__status search-dropdown__empty" role="status">
              {t('discovery.noResults')}
            </div>
          )}

          <ul id={listId} role="listbox" aria-label={t('discovery.results')} className="search-dropdown-options">
            {results.map((result, i) => (
              <li
                key={`${result.type}-${result.id}`}
                id={`${listId}-${i}`}
                role="option"
                tabIndex={-1}
                aria-selected={i === activeIndex}
                className={`search-result${i === activeIndex ? ' search-result--active' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => navigateTo(result.url)}
              >
                <span className={`search-result__badge search-result__badge--${result.type}`}>
                  {t(TYPE_KEYS[result.type])}
                </span>
                <span className="search-result__name">{result.name}</span>
                {result.subtitle && (
                  <span className="search-result__subtitle">{result.subtitle}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
