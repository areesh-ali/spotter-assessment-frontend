const HOUR_MS = 3_600_000
const EASTERNMOST_ZONE = 'America/New_York'

export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60)
  return `${Math.floor(minutes / 60)} h ${minutes % 60} m`
}

export function formatMiles(miles: number): string {
  return `${Math.round(miles).toLocaleString('en-US')} mi`
}

export function formatTime(iso: string, timeZone: string): string {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  })
  const part = Object.fromEntries(format.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]))
  return `${part.weekday} ${part.day} ${part.month}, ${part.hour}:${part.minute} ${part.timeZoneName}`
}

export function hourAt(startIso: string, hour: number): string {
  return new Date(Date.parse(startIso) + hour * HOUR_MS).toISOString()
}

export function nextFullHour(now: Date): string {
  const format = new Intl.DateTimeFormat('sv-SE', {
    timeZone: EASTERNMOST_ZONE,
    dateStyle: 'short',
    timeStyle: 'short',
  })
  return `${format.format(now.getTime() + HOUR_MS).replace(' ', 'T').slice(0, 14)}00`
}
