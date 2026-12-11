/**
 * Thin wrapper around fetch for the TicketBox API.
 *
 * One place builds the URL, attaches the bearer token and turns an error body
 * into a message a person can read, so components never parse responses.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function readableError(payload) {
  if (!payload) return 'Something went wrong. Please try again.'
  if (typeof payload.detail === 'string') return payload.detail
  // FastAPI validation errors arrive as a list of {loc, msg}.
  if (Array.isArray(payload.detail)) {
    return payload.detail
      .map((item) => {
        const field = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : ''
        return field ? `${field}: ${item.msg}` : item.msg
      })
      .join('. ')
  }
  return 'Something went wrong. Please try again.'
}

async function request(path, { method = 'GET', body, token, params } = {}) {
  const url = new URL(`${BASE_URL}${path}`, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        url.searchParams.set(key, value)
      }
    })
  }

  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(url.toString(), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0)
  }

  if (response.status === 204) return null

  const payload = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(readableError(payload), response.status)
  return payload
}

export const api = {
  auth: {
    register: (body) => request('/api/auth/register', { method: 'POST', body }),
    login: (body) => request('/api/auth/login', { method: 'POST', body }),
    me: (token) => request('/api/auth/me', { token }),
  },
  events: {
    list: (token) => request('/api/events', { token }),
    search: (params, token) => request('/api/events/search', { params, token }),
    get: (id, token) => request(`/api/events/${id}`, { token }),
    create: (body, token) => request('/api/events', { method: 'POST', body, token }),
    update: (id, body, token) => request(`/api/events/${id}`, { method: 'PUT', body, token }),
    remove: (id, token) => request(`/api/events/${id}`, { method: 'DELETE', token }),
    addSeats: (id, seats, token) =>
      request(`/api/events/${id}/add-seats`, { method: 'POST', body: { seats }, token }),
    book: (id, tickets, token) =>
      request(`/api/events/${id}/book`, { method: 'POST', body: { tickets }, token }),
  },
  bookings: {
    mine: (token) => request('/api/bookings/me', { token }),
    cancel: (id, token) => request(`/api/bookings/${id}/cancel`, { method: 'POST', token }),
  },
}
