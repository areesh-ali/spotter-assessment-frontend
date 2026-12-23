import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { searchPlaces } from '../api'
import type { Place } from '../types'

const DEBOUNCE_MS = 300
const MIN_QUERY_LENGTH = 3

interface Props {
  label: string
  error?: string
  onChange: (place: Place | null) => void
}

export default function PlaceInput({ label, error, onChange }: Props) {
  const id = useId()
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (query.length < MIN_QUERY_LENGTH) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        setResults(await searchPlaces(query, controller.signal))
        setFailed(false)
      } catch {
        if (controller.signal.aborted) return
        setResults([])
        setFailed(true)
      }
      setActive(0)
    }, DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const expanded = open && results !== null

  function type(value: string) {
    const next = value.trim()
    setText(value)
    setQuery(next)
    if (next !== query) setResults(null)
    setOpen(true)
    onChange(null)
  }

  function choose(place: Place) {
    setText(place.label)
    setQuery('')
    setResults(null)
    setOpen(false)
    onChange(place)
  }

  function keyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') setOpen(false)
    if (!expanded || results.length === 0) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((active + step + results.length) % results.length)
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      choose(results[active])
    }
  }

  return (
    <div className="field place">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={expanded}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={expanded && results.length > 0 ? `${id}-${active}` : undefined}
        autoComplete="off"
        placeholder="City or address"
        value={text}
        onChange={(event) => type(event.target.value)}
        onKeyDown={keyDown}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      />
      <ul id={`${id}-list`} role="listbox" aria-label={label} hidden={!expanded}>
        {results?.map((place, index) => (
          <li
            key={`${place.lat},${place.lon},${index}`}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(place)}
          >
            {place.label}
          </li>
        ))}
        {results?.length === 0 && <li className="empty">{failed ? 'Search unavailable' : 'No matches'}</li>}
      </ul>
      {error && <small className="field-error">{error}</small>}
    </div>
  )
}
