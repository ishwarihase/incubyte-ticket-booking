import { useCallback, useEffect, useMemo, useState } from 'react'
import AddSeatsModal from '../components/AddSeatsModal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import EventFormModal from '../components/EventFormModal.jsx'
import Spinner from '../components/Spinner.jsx'
import { useToast } from '../components/Toast.jsx'
import { IconEdit, IconPlus, IconSpark, IconTicket, IconTrash, IconUsers } from '../components/icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { formatDateTime, formatPrice, titleCase } from '../lib/format.js'

export default function AdminPage() {
  const { token } = useAuth()
  const toast = useToast()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [seatsFor, setSeatsFor] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    // An empty search returns every event, past ones included.
    api.events
      .search({}, token)
      .then(setEvents)
      .catch((apiError) => setError(apiError.message))
      .finally(() => setLoading(false))
  }, [token])

  useEffect(load, [load])

  const stats = useMemo(() => {
    const upcoming = events.filter((event) => !event.is_past).length
    const soldOut = events.filter((event) => event.is_sold_out).length
    const seats = events.reduce((sum, event) => sum + event.seats_available, 0)
    return { total: events.length, upcoming, soldOut, seats }
  }, [events])

  const upsert = (saved) =>
    setEvents((current) => {
      const exists = current.some((event) => event.id === saved.id)
      return exists
        ? current.map((event) => (event.id === saved.id ? saved : event))
        : [saved, ...current]
    })

  const handleSaved = (saved, wasEdit) => {
    upsert(saved)
    toast.success(wasEdit ? 'Event updated.' : 'Event created.')
  }

  const handleSeats = (saved) => {
    upsert(saved)
    toast.success('Seats added.')
  }

  const confirmDelete = async () => {
    try {
      await api.events.remove(deleting.id, token)
      setEvents((current) => current.filter((event) => event.id !== deleting.id))
      toast.success('Event deleted.')
    } catch (apiError) {
      toast.error(apiError.message)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-mint-300">
            Admin console
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-white">Manage events</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Create, edit and remove events, and add seats when a show sells out.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary whitespace-nowrap"
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
        >
          <IconPlus className="h-4 w-4" />
          New event
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Events', value: stats.total, icon: IconTicket },
          { label: 'Upcoming', value: stats.upcoming, icon: IconSpark },
          { label: 'Sold out', value: stats.soldOut, icon: IconUsers },
          { label: 'Seats on sale', value: stats.seats, icon: IconUsers },
        ].map((card) => (
          <div key={card.label} className="surface flex items-center gap-3 px-4 py-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-accent-200">
              <card.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500">{card.label}</p>
              <p className="text-lg font-semibold text-white">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="surface grid place-items-center py-16">
          <Spinner label="Loading events" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={IconTicket}
          title="No events yet"
          description="Add your first event and it will appear on the events page immediately."
          action={
            <button type="button" className="btn-primary mt-1" onClick={() => setFormOpen(true)}>
              Add an event
            </button>
          }
        />
      ) : (
        <div className="surface overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_0.8fr_0.7fr_auto] gap-4 border-b border-white/[0.07] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 lg:grid">
            <span>Event</span>
            <span>When</span>
            <span>Price</span>
            <span>Seats</span>
            <span className="text-right">Actions</span>
          </div>

          <ul className="divide-y divide-white/[0.06]">
            {events.map((event) => (
              <li
                key={event.id}
                className="grid gap-3 px-4 py-3.5 transition hover:bg-white/[0.02] lg:grid-cols-[minmax(0,2.2fr)_1fr_0.8fr_0.7fr_auto] lg:items-center lg:gap-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{event.name}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    <span className="font-mono">{event.event_code}</span> - {event.venue} -{' '}
                    {titleCase(event.category)}
                  </p>
                </div>

                <p className="text-xs text-slate-400">{formatDateTime(event.starts_at)}</p>
                <p className="text-sm text-slate-200">{formatPrice(event.ticket_price)}</p>

                <p className="flex items-center gap-2 text-sm">
                  <span className={event.seats_available > 0 ? 'text-slate-200' : 'text-rose-300'}>
                    {event.seats_available}
                  </span>
                  {event.is_past ? (
                    <span className="chip border-white/10 bg-white/[0.04] text-[10px]">Past</span>
                  ) : event.is_sold_out ? (
                    <span className="chip border-rose-400/30 bg-rose-500/10 text-[10px] text-rose-200">
                      Sold out
                    </span>
                  ) : null}
                </p>

                <div className="flex items-center gap-1.5 lg:justify-end">
                  <button
                    type="button"
                    className="btn-ghost px-2.5 py-1.5 text-xs"
                    onClick={() => setSeatsFor(event)}
                  >
                    <IconPlus className="h-3.5 w-3.5" />
                    Seats
                  </button>
                  <button
                    type="button"
                    className="btn-ghost px-2.5 py-1.5 text-xs"
                    onClick={() => {
                      setEditing(event)
                      setFormOpen(true)
                    }}
                  >
                    <IconEdit className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-danger px-2.5 py-1.5 text-xs"
                    onClick={() => setDeleting(event)}
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                    <span className="sr-only">Delete</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <EventFormModal
        open={formOpen}
        event={editing}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <AddSeatsModal
        open={Boolean(seatsFor)}
        event={seatsFor}
        onClose={() => setSeatsFor(null)}
        onSaved={handleSeats}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this event?"
        description={
          deleting
            ? `${deleting.name} will be removed along with any bookings made for it. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete event"
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}
