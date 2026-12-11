import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { IconCalendar, IconPin, IconTicket } from '../components/icons.jsx'
import Spinner from '../components/Spinner.jsx'
import { useToast } from '../components/Toast.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { formatDateTime, formatPrice, titleCase } from '../lib/format.js'

function StatusPill({ booking }) {
  if (booking.status === 'cancelled') {
    return (
      <span className="chip border-white/10 bg-white/[0.04] text-slate-400">Cancelled</span>
    )
  }
  if (!booking.can_cancel) {
    return <span className="chip border-white/10 bg-white/[0.04] text-slate-400">Completed</span>
  }
  return <span className="chip border-mint-400/30 bg-mint-500/10 text-mint-300">Confirmed</span>
}

export default function MyBookingsPage() {
  const { token } = useAuth()
  const toast = useToast()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toCancel, setToCancel] = useState(null)

  const load = () => {
    setLoading(true)
    api.bookings
      .mine(token)
      .then(setBookings)
      .catch((apiError) => setError(apiError.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [token])

  const summary = useMemo(() => {
    const active = bookings.filter((booking) => booking.status === 'confirmed')
    return {
      active: active.length,
      tickets: active.reduce((sum, booking) => sum + booking.tickets, 0),
      spent: active.reduce((sum, booking) => sum + Number(booking.total_price), 0),
    }
  }, [bookings])

  const cancelBooking = async () => {
    try {
      const updated = await api.bookings.cancel(toCancel.id, token)
      setBookings((current) =>
        current.map((booking) => (booking.id === updated.id ? updated : booking)),
      )
      toast.success('Booking cancelled and the seats are back on sale.')
      setToCancel(null)
    } catch (apiError) {
      toast.error(apiError.message)
      setToCancel(null)
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent-300">My bookings</p>
        <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-white">
          Everything you have booked
        </h1>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Active bookings', value: summary.active },
          { label: 'Tickets in hand', value: summary.tickets },
          { label: 'Spent so far', value: formatPrice(summary.spent) },
        ].map((card) => (
          <div key={card.label} className="surface px-4 py-3.5">
            <p className="text-xs uppercase tracking-wider text-slate-500">{card.label}</p>
            <p className="mt-1 text-xl font-semibold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="surface grid place-items-center py-16">
          <Spinner label="Loading your bookings" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={IconTicket}
          title="No bookings yet"
          description="When you book a ticket it will show up here, with a cancel button while the event is still ahead."
          action={
            <Link to="/" className="btn-primary mt-1">
              Browse events
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {bookings.map((booking) => (
            <li key={booking.id} className="surface p-4 animate-fade-up sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-base font-semibold text-white">
                      {booking.event.name}
                    </h2>
                    <StatusPill booking={booking} />
                    <span className="chip border-white/10 bg-white/[0.04] uppercase tracking-wider">
                      {titleCase(booking.event.category)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <IconCalendar className="h-3.5 w-3.5 text-slate-500" />
                      {formatDateTime(booking.event.starts_at)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <IconPin className="h-3.5 w-3.5 text-slate-500" />
                      {booking.event.venue}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                    </p>
                    <p className="text-base font-semibold text-white">
                      {formatPrice(booking.total_price)}
                    </p>
                  </div>
                  {booking.can_cancel ? (
                    <button
                      type="button"
                      className="btn-danger whitespace-nowrap"
                      onClick={() => setToCancel(booking)}
                    >
                      Cancel
                    </button>
                  ) : (
                    <span className="w-[88px] text-center text-xs text-slate-600">-</span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Cancel this booking?"
        description={
          toCancel
            ? `${toCancel.tickets} ticket${toCancel.tickets > 1 ? 's' : ''} for ${toCancel.event.name}. The seats go back on sale and this cannot be undone.`
            : ''
        }
        confirmLabel="Yes, cancel it"
        onConfirm={cancelBooking}
        onClose={() => setToCancel(null)}
      />
    </div>
  )
}
