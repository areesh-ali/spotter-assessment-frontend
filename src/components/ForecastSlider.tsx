import { formatTime } from '../format'

interface Props {
  hour: number
  maxHour: number
  time: string
  timeZone: string
  heatVisible: boolean
  onHourChange: (hour: number) => void
  onHeatVisibleChange: (visible: boolean) => void
}

export default function ForecastSlider(props: Props) {
  const label = `Hour ${props.hour} of ${props.maxHour}, ${formatTime(props.time, props.timeZone)}`

  return (
    <div className="slider">
      <div className="slider-head">
        <output>{label}</output>
        <label>
          <input
            type="checkbox"
            checked={props.heatVisible}
            onChange={(event) => props.onHeatVisibleChange(event.target.checked)}
          />
          Heatmap
        </label>
      </div>
      <input
        type="range"
        min={0}
        max={props.maxHour}
        step={1}
        value={props.hour}
        aria-label="Forecast hour"
        aria-valuetext={label}
        onChange={(event) => props.onHourChange(Number(event.target.value))}
      />
    </div>
  )
}
