import { useState, type FormEvent } from 'react'
import { nextFullHour } from '../format'
import type { Place, PlanRequest } from '../types'
import PlaceInput from './PlaceInput'

const INTERVALS = [10, 25, 50]

interface Props {
  loading: boolean
  errors?: Record<string, string>
  onSubmit: (trip: PlanRequest) => void
}

export default function TripForm({ loading, errors = {}, onSubmit }: Props) {
  const [origin, setOrigin] = useState<Place | null>(null)
  const [destination, setDestination] = useState<Place | null>(null)
  const [departure, setDeparture] = useState(() => nextFullHour(new Date()))
  const [load, setLoad] = useState('40000')
  const [interval, setInterval] = useState(25)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!origin || !destination) return
    onSubmit({
      origin_lat: origin.lat,
      origin_lon: origin.lon,
      dest_lat: destination.lat,
      dest_lon: destination.lon,
      departure,
      load_lb: Number(load),
      interval_mi: interval,
    })
  }

  return (
    <form className="trip-form" onSubmit={submit}>
      <PlaceInput label="Origin" error={errors.origin_lat ?? errors.origin_lon} onChange={setOrigin} />
      <PlaceInput label="Destination" error={errors.dest_lat ?? errors.dest_lon} onChange={setDestination} />
      <div className="field-row">
        <label className="field">
          <span>Departure</span>
          <input
            type="datetime-local"
            required
            value={departure}
            onChange={(event) => setDeparture(event.target.value)}
          />
          <small>Origin local time</small>
          {errors.departure && <small className="field-error">{errors.departure}</small>}
        </label>
        <label className="field">
          <span>Load (lb)</span>
          <input
            type="number"
            required
            min={0}
            max={80000}
            step={1}
            value={load}
            onChange={(event) => setLoad(event.target.value)}
          />
          {errors.load_lb && <small className="field-error">{errors.load_lb}</small>}
        </label>
      </div>
      <fieldset className="segmented">
        <legend>Check weather every</legend>
        {INTERVALS.map((miles) => (
          <label key={miles}>
            <input type="radio" name="interval" checked={interval === miles} onChange={() => setInterval(miles)} />
            <span>{miles} mi</span>
          </label>
        ))}
      </fieldset>
      <button className="submit" type="submit" disabled={loading || !origin || !destination}>
        {loading ? 'Planning' : 'Plan routes'}
      </button>
      {(!origin || !destination) && <small>Pick both places from the suggestions.</small>}
    </form>
  )
}
