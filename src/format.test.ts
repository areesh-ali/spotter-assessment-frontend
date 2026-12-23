import { describe, expect, it } from 'vitest'
import { formatDuration, formatMiles, formatTime, hourAt, nextFullHour } from './format'

describe('format', () => {
  it('formats durations', () => {
    expect(formatDuration(63932)).toBe('17 h 46 m')
    expect(formatDuration(3599)).toBe('1 h 0 m')
  })

  it('formats miles', () => {
    expect(formatMiles(1005.1)).toBe('1,005 mi')
  })

  it('formats a time in the given zone across a day boundary', () => {
    expect(formatTime('2026-12-25T05:30:00Z', 'America/Chicago')).toBe('Thu 24 Dec, 23:30 CST')
    expect(formatTime('2026-12-25T06:00:00Z', 'America/Chicago')).toBe('Fri 25 Dec, 00:00 CST')
  })

  it('offsets the forecast start by whole hours', () => {
    expect(hourAt('2026-12-24T14:00:00Z', 18)).toBe('2026-12-25T08:00:00.000Z')
  })

  it('gives the next full hour in US Eastern time', () => {
    expect(nextFullHour(new Date('2026-12-24T04:40:00Z'))).toBe('2026-12-24T00:00')
  })
})
