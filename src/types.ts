export type Level = 0 | 1 | 2 | 3 | 4

export interface Place {
  label: string
  lat: number
  lon: number
}

export interface PlanRequest {
  origin_lat: number
  origin_lon: number
  dest_lat: number
  dest_lon: number
  departure: string
  load_lb: number
  interval_mi: number
}

export interface Checkpoint {
  mile: number
  lat: number
  lon: number
  eta: string
  miles: number
  cell: number
  level: Level
  cause: 'wind' | 'rain' | 'snow' | null
  load_rule: boolean
  gust_mph: number
  wind_mph: number
  rain_in: number
  snow_in: number
}

export interface Route {
  distance_mi: number
  duration_s: number
  arrival: string
  geometry: string
  level: Level
  avg_risk: number
  miles: number[]
  checkpoints: Checkpoint[]
}

export interface Recommendation {
  safe: boolean
  reason: string
}

export interface Plan {
  timezone: string
  departure: string
  load_lb: number
  interval_mi: number
  grid_deg: number
  notice: string | null
  recommendation: Recommendation
  forecast: {
    start: string
    hours: number
    cells: string[]
  }
  routes: Route[]
}
