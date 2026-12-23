import polyline from '@mapbox/polyline'
import type { ExpressionSpecification } from 'maplibre-gl'
import type { Checkpoint, Plan } from './types'

const PIXELS_PER_MILE_AT_ZOOM_0 = 0.0265
const RADIUS_PER_INTERVAL = 0.75
const MIN_HEAT_RADIUS_PX = 11
const HEAT_ZOOMS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16]

function point(checkpoint: Checkpoint, properties: GeoJSON.GeoJsonProperties): GeoJSON.Feature {
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [checkpoint.lon, checkpoint.lat] },
    properties,
  }
}

function collection(features: GeoJSON.Feature[]): GeoJSON.FeatureCollection {
  return { type: 'FeatureCollection', features }
}

export function routeLines(plan: Plan): GeoJSON.FeatureCollection {
  return collection(
    plan.routes.map((route, index) => ({
      type: 'Feature',
      geometry: polyline.toGeoJSON(route.geometry),
      properties: { route: index },
    })),
  )
}

export function checkpointDots(plan: Plan): GeoJSON.FeatureCollection {
  return collection(
    plan.routes.flatMap((route, routeIndex) =>
      route.checkpoints.map((checkpoint, index) =>
        point(checkpoint, { route: routeIndex, index, level: checkpoint.level }),
      ),
    ),
  )
}

export function heatPoints(plan: Plan): GeoJSON.FeatureCollection {
  return collection(
    plan.routes
      .flatMap((route) => route.checkpoints)
      .map((checkpoint) => point(checkpoint, { levels: plan.forecast.cells[checkpoint.cell] })),
  )
}

export function heatRadius(intervalMiles: number): ExpressionSpecification {
  const radiusAtZoom0 = RADIUS_PER_INTERVAL * intervalMiles * PIXELS_PER_MILE_AT_ZOOM_0
  const stops = HEAT_ZOOMS.flatMap((zoom) => [zoom, Math.max(MIN_HEAT_RADIUS_PX, radiusAtZoom0 * 2 ** zoom)])
  return ['interpolate', ['exponential', 2], ['zoom'], ...stops] as ExpressionSpecification
}

export function truckIndex(checkpoints: Checkpoint[], time: string): number | null {
  const target = Date.parse(time)
  if (target > Date.parse(checkpoints[checkpoints.length - 1].eta)) return null
  const next = checkpoints.findIndex((checkpoint) => Date.parse(checkpoint.eta) > target)
  if (next === -1) return checkpoints.length - 1
  return Math.max(0, next - 1)
}

export function pickFeature<T extends { layer: { id: string }; properties: GeoJSON.GeoJsonProperties }>(
  features: T[],
  selected: number,
): T | undefined {
  const isDot = (feature: T) => feature.layer.id === 'dots'
  const isSelected = (feature: T) => feature.properties?.route === selected
  return (
    features.find((feature) => isDot(feature) && isSelected(feature)) ??
    features.find(isDot) ??
    features.find(isSelected) ??
    features[0]
  )
}

export function bounds(lines: GeoJSON.FeatureCollection): [number, number, number, number] {
  let [west, south, east, north] = [180, 90, -180, -90]
  for (const feature of lines.features) {
    for (const [lon, lat] of (feature.geometry as GeoJSON.LineString).coordinates) {
      west = Math.min(west, lon)
      south = Math.min(south, lat)
      east = Math.max(east, lon)
      north = Math.max(north, lat)
    }
  }
  return [west, south, east, north]
}
