import { memo } from 'react'
import { formatDuration, formatMiles, formatTime } from '../format'
import { LEVELS, ROUTE_LETTERS } from '../risk'
import type { Plan } from '../types'
import CheckpointTable from './CheckpointTable'
import RiskBar from './RiskBar'

interface Props {
  plan: Plan
  selected: number
  onSelect: (index: number) => void
}

function RouteList({ plan, selected, onSelect }: Props) {
  const { recommendation, routes, timezone } = plan

  return (
    <section aria-label="Routes">
      {!recommendation.safe && (
        <p className="banner banner-warning" role="alert">
          Every route passes through No Travel conditions at this departure time. Consider delaying.
        </p>
      )}
      <div className="verdict">
        <strong>{recommendation.safe ? 'Take Route A' : 'Least exposure: Route A'}</strong>
        <span>{recommendation.reason}</span>
      </div>
      {plan.notice && <p className="banner">{plan.notice}</p>}
      <ol className="routes">
        {routes.map((route, index) => (
          <li key={index}>
            <button type="button" aria-pressed={index === selected} onClick={() => onSelect(index)}>
              <span className="route-head">
                <span className="route-name">Route {ROUTE_LETTERS[index]}</span>
                {index === 0 && <span className="tag">{recommendation.safe ? 'Recommended' : 'Least exposure'}</span>}
              </span>
              <span className="route-figures">
                <strong>{formatDuration(route.duration_s)}</strong>
                <span>{formatMiles(route.distance_mi)}</span>
              </span>
              <span className="route-detail">Arrives {formatTime(route.arrival, timezone)}</span>
              <span className="route-detail">
                <span>
                  Worst <i className="swatch" style={{ background: LEVELS[route.level].color }} />
                  <b>{LEVELS[route.level].name}</b>
                </span>
                <span>Average risk {route.avg_risk.toFixed(1)} of 4</span>
              </span>
              <RiskBar miles={route.miles} />
            </button>
          </li>
        ))}
      </ol>
      <CheckpointTable
        routeName={ROUTE_LETTERS[selected]}
        checkpoints={routes[selected].checkpoints}
        timeZone={timezone}
      />
      <p className="footnote">
        ETAs assume continuous driving. Forecast grid {plan.grid_deg} degrees. Times in {timezone}.
      </p>
    </section>
  )
}

export default memo(RouteList)
