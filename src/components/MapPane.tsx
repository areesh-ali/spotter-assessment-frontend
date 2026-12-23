import { useState } from 'react'
import { hourAt } from '../format'
import type { Plan } from '../types'
import ForecastSlider from './ForecastSlider'
import Legend from './Legend'
import MapView from './MapView'

interface Props {
  plan: Plan | null
  selected: number
  onSelect: (index: number) => void
}

export default function MapPane({ plan, selected, onSelect }: Props) {
  const [hour, setHour] = useState(0)
  const [heatVisible, setHeatVisible] = useState(true)
  const [shownPlan, setShownPlan] = useState(plan)

  if (plan !== shownPlan) {
    setShownPlan(plan)
    setHour(0)
  }

  return (
    <div className="map-pane">
      <div className="map">
        <MapView plan={plan} selected={selected} hour={hour} heatVisible={heatVisible} onSelect={onSelect} />
      </div>
      {plan && (
        <>
          <ForecastSlider
            hour={hour}
            maxHour={plan.forecast.hours - 1}
            time={hourAt(plan.forecast.start, hour)}
            timeZone={plan.timezone}
            heatVisible={heatVisible}
            onHourChange={setHour}
            onHeatVisibleChange={setHeatVisible}
          />
          <Legend />
        </>
      )}
    </div>
  )
}
