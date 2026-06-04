import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { search } from '../services/searchService'

const TYPE_LABELS = {
  country: 'Country',
  region: 'Region',
  attraction: 'Attraction',
  hotel: 'Hotel',
}

// variant: 'navbar' | 'home'
export default function SearchBox({ variant = 'navbar', onNavigate }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const debounceRef = useRef(null)
  const cancelRef = useRef(false)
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

  function handleChange(e) {
    const value = e.target.value
    setQuery(value)
    setActiveIndex(-1)

    clearTimeout(debounceRef.current)

    if (value.trim().length < 2) {
      setResults([])
      setIsOpen(false)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setIsOpen(true)
    cancelRef.current = false

    debounceRef.current = setTimeout(async () => {
      const data = await search(value)
      if (cancelRef.current) return
      setResults(data)
      setIsLoading(false)
    }, 300)
  }

  function handleClear() {
    cancelRef.current = true
    clearTimeout(debounceRef.current)
    setQuery('')
    setResults([])
    setIsOpen(false)
    setIsLoading(false)
    setActiveIndex(-1)
    inputRef.current?.focus()
  }

  function navigateTo(url) {
    setQuery('')
    setResults([])
    setIsOpen(false)
    setActiveIndex(-1)
    onNavigate?.()
    navigate(url)
  }

  function handleKeyDown(e) {
    if (!isOpen) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0 && results[activeIndex]) {
        navigateTo(results[activeIndex].url)
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
      inputRef.current?.blur()
    }
  }

  const showEmpty = isOpen && !isLoading && query.trim().length >= 2 && results.length === 0

  return (
    <div
      className={`search-box search-box--${variant}`}
      ref={containerRef}
      role="combobox"
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-owns="search-listbox"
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
          placeholder="Search countries, attractions…"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim().length >= 2 && results.length > 0) setIsOpen(true)
          }}
          aria-label="Search"
          aria-autocomplete="list"
          aria-controls="search-listbox"
          aria-activedescendant={activeIndex >= 0 ? `search-result-${activeIndex}` : undefined}
          autoComplete="off"
          spellCheck={false}
        />

        {query && (
          <button
            type="button"
            className="search-box__clear"
            onClick={handleClear}
            aria-label="Clear search"
            tabIndex={-1}
          >
            ×
          </button>
        )}
      </div>

      {isOpen && (
        <ul
          id="search-listbox"
          role="listbox"
          className="search-dropdown"
          aria-label="Search results"
        >
          {isLoading && (
            <li className="search-dropdown__status" role="status">
              Searching…
            </li>
          )}

          {showEmpty && (
            <li className="search-dropdown__status search-dropdown__empty" role="status">
              No results found.
            </li>
          )}

          {!isLoading &&
            results.map((result, i) => (
              <li
                key={result.id}
                id={`search-result-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                className={`search-result${i === activeIndex ? ' search-result--active' : ''}`}
                onPointerDown={(e) => {
                  // Prevent input blur before click registers
                  e.preventDefault()
                  navigateTo(result.url)
                }}
              >
                <span className={`search-result__badge search-result__badge--${result.type}`}>
                  {TYPE_LABELS[result.type]}
                </span>
                <span className="search-result__name">{result.name}</span>
                {result.subtitle && (
                  <span className="search-result__subtitle">{result.subtitle}</span>
                )}
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}
