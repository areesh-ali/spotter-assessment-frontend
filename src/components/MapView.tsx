import { useEffect, useMemo, useRef, useState } from 'react'
import type { ExpressionSpecification } from 'maplibre-gl'
import Map, { Layer, Marker, Source, type MapLayerMouseEvent, type MapRef } from 'react-map-gl/maplibre'
import { hourAt } from '../format'
import { bounds, checkpointDots, heatPoints, heatRadius, pickFeature, routeLines } from '../mapData'
import { heatColor, heatSortKey, levelColor, ROUTE_LETTERS } from '../risk'
import type { Plan } from '../types'
import CheckpointPopup from './CheckpointPopup'
import TruckRing from './TruckRing'

const BASEMAP = 'https://tiles.openfreemap.org/styles/positron'
const CONTINENTAL_US: [number, number, number, number] = [-125, 24, -66, 50]
const INK = '#1b1f23'
const FIRST_PLACE_LABEL = 'label_other'
const FIT_PADDING = { top: 40, right: 40, bottom: 72, left: 40 }
const CLICKABLE_LAYERS = ['dots', 'route-hit']
const WEATHER_CREDIT = '<a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>'

interface Props {
  plan: Plan | null
  selected: number
  hour: number
  heatVisible: boolean
  onSelect: (index: number) => void
}

export default function MapView({ plan, selected, hour, heatVisible, onSelect }: Props) {
  const map = useRef<MapRef>(null)
  const [popup, setPopup] = useState<{ plan: Plan; route: number; index: number } | null>(null)
  const [hovering, setHovering] = useState(false)

  const data = useMemo(
    () => plan && { lines: routeLines(plan), dots: checkpointDots(plan), heat: heatPoints(plan) },
    [plan],
  )

  useEffect(() => {
    if (data) map.current?.fitBounds(bounds(data.lines), { padding: FIT_PADDING })
  }, [data])

  const isSelected: ExpressionSpecification = ['==', ['get', 'route'], selected]
  const checkpoints = plan?.routes[selected].checkpoints

  function click(event: MapLayerMouseEvent) {
    const feature = pickFeature(event.features ?? [], selected)
    if (!plan || !feature) return setPopup(null)
    const { route, index } = feature.properties
    onSelect(route)
    setPopup(index === undefined ? null : { plan, route, index })
  }

  return (
    <Map
      ref={map}
      mapStyle={BASEMAP}
      initialViewState={{ bounds: CONTINENTAL_US }}
      dragRotate={false}
      pitchWithRotate={false}
      attributionControl={{ customAttribution: WEATHER_CREDIT }}
      cursor={hovering ? 'pointer' : 'grab'}
      interactiveLayerIds={data ? CLICKABLE_LAYERS : undefined}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={click}
    >
      {plan && data && checkpoints && (
        <>
          <Source id="heat" type="geojson" data={data.heat}>
            <Layer
              id="heat"
              beforeId={FIRST_PLACE_LABEL}
              type="circle"
              layout={{ 'circle-sort-key': heatSortKey(hour) }}
              paint={{
                'circle-color': heatColor(hour),
                'circle-color-transition': { duration: 0 },
                'circle-radius': heatRadius(plan.interval_mi),
                'circle-blur': 0.7,
                'circle-opacity': heatVisible ? 0.55 : 0,
              }}
            />
          </Source>
          <Source id="routes" type="geojson" data={data.lines}>
            <Layer
              id="route-hit"
              beforeId={FIRST_PLACE_LABEL}
              type="line"
              paint={{ 'line-width': 16, 'line-opacity': 0 }}
            />
            <Layer
              id="route-other"
              beforeId={FIRST_PLACE_LABEL}
              type="line"
              filter={['!=', ['get', 'route'], selected]}
              layout={{ 'line-join': 'round', 'line-cap': 'round' }}
              paint={{ 'line-color': '#7d838a', 'line-width': 3 }}
            />
            <Layer
              id="route-casing"
              beforeId={FIRST_PLACE_LABEL}
              type="line"
              filter={['==', ['get', 'route'], selected]}
              layout={{ 'line-join': 'round', 'line-cap': 'round' }}
              paint={{ 'line-color': '#ffffff', 'line-width': 9 }}
            />
            <Layer
              id="route-selected"
              beforeId={FIRST_PLACE_LABEL}
              type="line"
              filter={['==', ['get', 'route'], selected]}
              layout={{ 'line-join': 'round', 'line-cap': 'round' }}
              paint={{ 'line-color': INK, 'line-width': 5 }}
            />
          </Source>
          <Source id="dots" type="geojson" data={data.dots}>
            <Layer
              id="dots"
              beforeId={FIRST_PLACE_LABEL}
              type="circle"
              layout={{ 'circle-sort-key': ['case', isSelected, 1, 0] }}
              paint={{
                'circle-color': levelColor,
                'circle-radius': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  3,
                  ['+', ['case', isSelected, 1.5, 1], ['*', 0.3, ['get', 'level']]],
                  5,
                  ['+', ['case', isSelected, 3.5, 2], ['*', 0.6, ['get', 'level']]],
                  8,
                  ['+', ['case', isSelected, 5, 3], ['*', 0.8, ['get', 'level']]],
                ],
                'circle-opacity': ['case', isSelected, 1, 0.6],
                'circle-stroke-color': '#ffffff',
                'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 3, 0, 5, ['case', isSelected, 1.5, 0]],
              }}
            />
          </Source>
          <TruckRing checkpoints={checkpoints} time={hourAt(plan.forecast.start, hour)} />
          <Marker longitude={checkpoints[0].lon} latitude={checkpoints[0].lat}>
            <span className="endpoint endpoint-origin" role="img" aria-label="Origin" />
          </Marker>
          <Marker
            longitude={checkpoints[checkpoints.length - 1].lon}
            latitude={checkpoints[checkpoints.length - 1].lat}
          >
            <span className="endpoint" role="img" aria-label="Destination" />
          </Marker>
        </>
      )}
      {popup && popup.plan === plan && (
        <CheckpointPopup
          checkpoint={plan.routes[popup.route].checkpoints[popup.index]}
          routeName={ROUTE_LETTERS[popup.route]}
          timeZone={plan.timezone}
          onClose={() => setPopup(null)}
        />
      )}
    </Map>
  )
}
