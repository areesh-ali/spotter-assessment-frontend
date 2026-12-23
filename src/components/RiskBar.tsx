import { formatMiles } from '../format'
import { LEVELS } from '../risk'

export default function RiskBar({ miles }: { miles: number[] }) {
  const written = miles[4] > 0 ? [4, 3, 2] : [3, 2]

  return (
    <span className="risk">
      <span className="risk-bar" aria-hidden="true">
        {miles.map(
          (value, level) =>
            value > 0 && <span key={level} style={{ flexGrow: value, background: LEVELS[level].color }} />,
        )}
      </span>
      <span className="risk-miles">
        {written.map((level) => (
          <span key={level}>
            {LEVELS[level].name} {formatMiles(miles[level])}
          </span>
        ))}
      </span>
    </span>
  )
}
