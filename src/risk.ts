import type { ExpressionSpecification } from 'maplibre-gl'

export const LEVELS = [
  { name: 'Low', color: '#3a8f5c' },
  { name: 'Moderate', color: '#d4a900' },
  { name: 'High', color: '#e07a00' },
  { name: 'Severe', color: '#c62828' },
  { name: 'No Travel', color: '#5a1a6b' },
]

function matchLevel(input: ExpressionSpecification): ExpressionSpecification {
  return [
    'match',
    input,
    '0',
    LEVELS[0].color,
    '1',
    LEVELS[1].color,
    '2',
    LEVELS[2].color,
    '3',
    LEVELS[3].color,
    LEVELS[4].color,
  ]
}

export const levelColor = matchLevel(['to-string', ['get', 'level']])

function levelAt(hour: number): ExpressionSpecification {
  return ['slice', ['get', 'levels'], hour, hour + 1]
}

export function heatColor(hour: number): ExpressionSpecification {
  return matchLevel(levelAt(hour))
}

export function heatSortKey(hour: number): ExpressionSpecification {
  return ['to-number', levelAt(hour)]
}

export const ROUTE_LETTERS = 'ABC'
