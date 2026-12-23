import { useState } from 'react'
import { ApiError, planTrip } from './api'
import MapPane from './components/MapPane'
import RouteList from './components/RouteList'
import TripForm from './components/TripForm'
import type { Plan, PlanRequest } from './types'

export default function App() {
  const [plan, setPlan] = useState<Plan | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(0)

  async function submit(trip: PlanRequest) {
    setLoading(true)
    setError(null)
    setPlan(null)
    setSelected(0)
    try {
      setPlan(await planTrip(trip))
    } catch (cause) {
      setError(cause instanceof ApiError ? cause : new ApiError('Something went wrong.', 0))
    }
    setLoading(false)
  }

  return (
    <div className="app">
      <main className="panel">
        <h1>Truck route weather</h1>
        <TripForm loading={loading} errors={error?.fields} onSubmit={submit} />
        <div aria-live="polite">
          {error && <p className="banner banner-error">{error.message}</p>}
          {loading && (
            <>
              <p className="hint">Finding routes and reading forecasts. Long trips can take 15 seconds.</p>
              <div className="placeholder" />
              <div className="placeholder" />
              <div className="placeholder" />
            </>
          )}
          {!plan && !loading && !error && <p className="hint">Enter a trip to compare three routes.</p>}
        </div>
        {plan && <RouteList plan={plan} selected={selected} onSelect={setSelected} />}
      </main>
      <MapPane plan={plan} selected={selected} onSelect={setSelected} />
    </div>
  )
}
