import { describe, expect, it } from 'vitest'
import { heatPoints, pickFeature, truckIndex } from './mapData'
import type { Checkpoint, Plan } from './types'

const checkpoints = ['14:00', '14:30', '15:00'].map((time) => ({ eta: `2026-12-24T${time}:00Z` }) as Checkpoint)

describe('truckIndex', () => {
  it('stays on the last checkpoint reached', () => {
    expect(truckIndex(checkpoints, '2026-12-24T14:20:00Z')).toBe(0)
    expect(truckIndex(checkpoints, '2026-12-24T14:50:00Z')).toBe(1)
    expect(truckIndex(checkpoints, '2026-12-24T15:00:00Z')).toBe(2)
  })

  it('waits at the first checkpoint before departure', () => {
    expect(truckIndex(checkpoints, '2026-12-24T13:00:00Z')).toBe(0)
  })

  it('is empty after arrival', () => {
    expect(truckIndex(checkpoints, '2026-12-24T16:00:00Z')).toBeNull()
  })
})

describe('heatPoints', () => {
  it('gives each point the levels of its own cell', () => {
    const plan = {
      forecast: { cells: ['04', '30'] },
      routes: [{ checkpoints: [{ cell: 1 }, { cell: 0 }] }],
    } as unknown as Plan
    expect(heatPoints(plan).features.map((feature) => feature.properties?.levels)).toEqual(['30', '04'])
  })
})

describe('pickFeature', () => {
  const feature = (id: string, route: number) => ({ layer: { id }, properties: { route } })

  it('prefers a dot, then the selected route', () => {
    const line = feature('route-hit', 0)
    const selectedLine = feature('route-hit', 1)
    const dot = feature('dots', 0)
    const selectedDot = feature('dots', 1)
    expect(pickFeature([line, dot, selectedDot], 1)).toBe(selectedDot)
    expect(pickFeature([selectedLine, dot], 1)).toBe(dot)
    expect(pickFeature([line, selectedLine], 1)).toBe(selectedLine)
    expect(pickFeature([line], 1)).toBe(line)
  })
})
