import type { Place, Plan, PlanRequest } from './types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export class ApiError extends Error {
  status: number
  fields?: Record<string, string>

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/api/${path}`, init).catch((cause: Error) => {
    throw cause.name === 'AbortError' ? cause : new ApiError('Cannot reach the server.', 0)
  })
  const body = await response.json().catch(() => null)
  if (!response.ok || body === null) {
    throw new ApiError(body?.error ?? 'Something went wrong.', response.status, body?.fields)
  }
  return body as T
}

export function wake(): void {
  fetch(`${API_URL}/api/health`).catch(() => {})
}

export async function searchPlaces(query: string, signal: AbortSignal): Promise<Place[]> {
  const body = await request<{ results: Place[] }>(`geocode?q=${encodeURIComponent(query)}`, { signal })
  return body.results
}

export function planTrip(trip: PlanRequest): Promise<Plan> {
  return request<Plan>('plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(trip),
  })
}
