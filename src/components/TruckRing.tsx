import { Marker } from 'react-map-gl/maplibre'
import { truckIndex } from '../mapData'
import type { Checkpoint } from '../types'

export default function TruckRing({ checkpoints, time }: { checkpoints: Checkpoint[]; time: string }) {
  const index = truckIndex(checkpoints, time)
  if (index === null) return null

  return (
    <Marker longitude={checkpoints[index].lon} latitude={checkpoints[index].lat} className="truck-marker">
      <span className="truck" role="img" aria-label="Truck position at the slider time" />
    </Marker>
  )
}
