import { useCallback, useEffect, useState } from 'react'
import BookingModal from '../components/BookingModal.jsx'
import EmptyState from '../components/EmptyState.jsx'
import EventCard from '../components/EventCard.jsx'
import FilterBar from '../components/FilterBar.jsx'
import { IconSearch, IconTicket } from '../components/icons.jsx'
import { useToast } from '../components/Toast.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'

const EMPTY_FILTERS = {
  name: '',
  category: '',
  venue: '',
  date_from: '',
  date_to: '',
  min_price: '',
  max_price: '',
}

/** Date inputs give a plain day; the API wants an instant, so pin IST days. */
const dayStart = (day) => (day ? `${day}T00:00:00+05:30` : '')
const dayEnd = (day) => (day ? `${day}T23:59:59+05:30` : '')

function SkeletonCard() {
  return (
    <div className="surface animate-pulse overflow-hidden">
      <div className="h-28 bg-white/[0.05]" />
      <div className="space-y-2.5 p-4">
        <div className="h-3.5 w-3/4 rounded bg-white/[0.07]" />
        <div className="h-3 w-1/2 rounded bg-white/[0.05]" />
        <div className="h-9 w-full rounded-xl bg-white/[0.05]" />
      </div>
    </div>
  )
}

export default function EventsPage() {
  const { token, user } = useAuth()
  const toast = useToast()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingEvent, setBookingEvent] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const filtered = Object.values(filters).some(Boolean)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    const request = filtered
      ? api.events.search(
          {
            name: filters.name,
            category: filters.category,
            venue: filters.venue,
            min_price: filters.min_price,
            max_price: filters.max_price,
            date_from: dayStart(filters.date_from),
            date_to: dayEnd(filters.date_to),
          },
          token,
        )
      : api.events.list(token)

    request
      .then((data) => {
        if (cancelled) return
        // The plain listing already excludes past events; a search may include
        // them, so drop anything that has started from the browse view.
        setEvents(filtered ? data.filter((event) => !event.is_past) : data)
      })
      .catch((apiError) => {
        if (!cancelled) setError(apiError.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [filters, filtered, token, refreshKey])

  const handleFilters = useCallback((next) => setFilters(next), [])

  const handleBooked = () => setRefreshKey((key) => key + 1)

  const firstName = user?.name?.split(' ')[0] ?? 'there'

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent-300">
            What is on
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-white">
            Hey {firstName}, find your next night out
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {loading ? 'Loading events...' : `${events.length} upcoming ${events.length === 1 ? 'event' : 'events'} you can book right now.`}
          </p>
        </div>
      </header>

      <FilterBar filters={filters} onChange={handleFilters} resultCount={events.length} />

      {error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={filtered ? IconSearch : IconTicket}
          title={filtered ? 'No events match those filters' : 'No upcoming events yet'}
          description={
            filtered
              ? 'Try a wider date range, a different category, or clear the filters.'
              : 'An administrator can add events from the admin page.'
          }
          action={
            filtered ? (
              <button
                type="button"
                className="btn-ghost mt-1"
                onClick={() => handleFilters(EMPTY_FILTERS)}
              >
                Clear filters
              </button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              index={index}
              onBook={(selected) => {
                setBookingEvent(selected)
                toast.push('Choose how many tickets you need.')
              }}
            />
          ))}
        </div>
      )}

      <BookingModal
        event={bookingEvent}
        open={Boolean(bookingEvent)}
        onClose={() => setBookingEvent(null)}
        onBooked={handleBooked}
      />
    </div>
  )
}
