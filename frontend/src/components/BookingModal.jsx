import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { formatDateTime, formatPrice } from '../lib/format.js'
import { useToast } from './Toast.jsx'
import Modal from './Modal.jsx'
import { IconMinus, IconPlus, IconTicket } from './icons.jsx'

const MAX_PER_ORDER = 10

export default function BookingModal({ event, open, onClose, onBooked }) {
  const toast = useToast()
  const { token } = useAuth()
  const [tickets, setTickets] = useState(1)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const ceiling = Math.max(1, Math.min(event?.seats_available ?? 1, MAX_PER_ORDER))

  useEffect(() => {
    if (open) {
      setTickets(1)
      setError('')
    }
  }, [open, event?.id])

  if (!event) return null

  const total = Number(event.ticket_price) * tickets

  const submit = async () => {
    setSubmitting(true)
    setError('')
    try {
      const booking = await api.events.book(event.id, tickets, token)
      onBooked(booking)
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${event.name}.`)
      onClose()
    } catch (apiError) {
      setError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Book your tickets"
      description={`${event.name} - ${formatDateTime(event.starts_at)}`}
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-white/10 bg-ink-800/60 p-3.5">
          <p className="flex items-center justify-between text-sm text-slate-300">
            <span>Price per ticket</span>
            <span className="font-semibold text-white">{formatPrice(event.ticket_price)}</span>
          </p>
          <p className="mt-1.5 flex items-center justify-between text-sm text-slate-300">
            <span>Seats left</span>
            <span className="font-semibold text-white">{event.seats_available}</span>
          </p>
        </div>

        <div>
          <p className="label">Number of tickets</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn-ghost h-10 w-10 px-0"
              onClick={() => setTickets((current) => Math.max(1, current - 1))}
              disabled={tickets <= 1}
              aria-label="One fewer ticket"
            >
              <IconMinus className="h-4 w-4" />
            </button>
            <span className="min-w-[3rem] text-center text-xl font-semibold text-white">{tickets}</span>
            <button
              type="button"
              className="btn-ghost h-10 w-10 px-0"
              onClick={() => setTickets((current) => Math.min(ceiling, current + 1))}
              disabled={tickets >= ceiling}
              aria-label="One more ticket"
            >
              <IconPlus className="h-4 w-4" />
            </button>
            <div className="ml-auto flex gap-1.5">
              {[1, 2, 4].filter((value) => value <= ceiling).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTickets(value)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    tickets === value
                      ? 'border-accent-400/50 bg-accent-500/15 text-accent-100'
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
          {ceiling < MAX_PER_ORDER ? (
            <p className="mt-2 text-xs text-slate-500">
              Only {ceiling} can be booked in one go for this event.
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-gradient-to-r from-accent-500/15 to-transparent px-4 py-3">
          <span className="text-sm text-slate-300">Total to pay</span>
          <span className="text-lg font-semibold text-white">{formatPrice(total)}</span>
        </div>

        {error ? (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <div className="flex gap-2">
          <button type="button" className="btn-ghost flex-1" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="button" className="btn-primary flex-1" onClick={submit} disabled={submitting}>
            <IconTicket className="h-4 w-4" />
            {submitting ? 'Booking...' : 'Confirm booking'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
