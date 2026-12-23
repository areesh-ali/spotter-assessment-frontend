import { formatTime } from '../format'
import { LEVELS } from '../risk'
import type { Checkpoint } from '../types'

interface Props {
  routeName: string
  checkpoints: Checkpoint[]
  timeZone: string
}

export default function CheckpointTable({ routeName, checkpoints, timeZone }: Props) {
  return (
    <details className="checkpoints">
      <summary>Route {routeName} checkpoints</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">Mile</th>
            <th scope="col">ETA</th>
            <th scope="col">Risk</th>
            <th scope="col">Gust mph</th>
            <th scope="col">Rain in/hr</th>
            <th scope="col">Snow in/hr</th>
          </tr>
        </thead>
        <tbody>
          {checkpoints.map((checkpoint) => (
            <tr key={checkpoint.mile}>
              <td>{Math.round(checkpoint.mile).toLocaleString('en-US')}</td>
              <td>{formatTime(checkpoint.eta, timeZone)}</td>
              <td>
                <i className="swatch" style={{ background: LEVELS[checkpoint.level].color }} />
                {LEVELS[checkpoint.level].name}
              </td>
              <td>{checkpoint.gust_mph.toFixed(1)}</td>
              <td>{checkpoint.rain_in.toFixed(3)}</td>
              <td>{checkpoint.snow_in.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
