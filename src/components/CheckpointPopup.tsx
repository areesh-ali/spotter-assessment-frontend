import { Popup } from 'react-map-gl/maplibre'
import { formatTime } from '../format'
import { LEVELS } from '../risk'
import type { Checkpoint } from '../types'

interface Props {
  checkpoint: Checkpoint
  routeName: string
  timeZone: string
  onClose: () => void
}

export default function CheckpointPopup({ checkpoint, routeName, timeZone, onClose }: Props) {
  const level = LEVELS[checkpoint.level]

  return (
    <Popup longitude={checkpoint.lon} latitude={checkpoint.lat} closeOnClick={false} offset={10} onClose={onClose}>
      <div className="popup">
        <p>
          Route {routeName}, mile {Math.round(checkpoint.mile).toLocaleString('en-US')}
        </p>
        <p>Arrive {formatTime(checkpoint.eta, timeZone)}</p>
        <p className="popup-level">
          <i className="swatch" style={{ background: level.color }} />
          {level.name}
          {checkpoint.cause && ` (${checkpoint.cause})`}
        </p>
        {checkpoint.load_rule && <p>Raised by load rule</p>}
        <dl>
          <dt>Gust</dt>
          <dd>{checkpoint.gust_mph.toFixed(1)} mph</dd>
          <dt>Sustained wind</dt>
          <dd>{checkpoint.wind_mph.toFixed(1)} mph</dd>
          <dt>Rain</dt>
          <dd>{checkpoint.rain_in.toFixed(3)} in/hr</dd>
          <dt>Snow</dt>
          <dd>{checkpoint.snow_in.toFixed(2)} in/hr</dd>
        </dl>
      </div>
    </Popup>
  )
}
