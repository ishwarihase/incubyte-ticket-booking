import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import Modal from './Modal.jsx'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'workshop', 'comedy']

const BLANK = {
  event_code: '',
  name: '',
  venue: '',
  category: 'concert',
  starts_at: '',
  ticket_price: '',
  seats_available: '',
}

/** <input type="datetime-local"> wants a local wall-clock string. */
function toLocalInput(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function EventFormModal({ open, event, onClose, onSaved }) {
  const { token } = useAuth()
  const [form, setForm] = useState(BLANK)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const isEdit = Boolean(event)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(
      event
        ? {
            event_code: event.event_code,
            name: event.name,
            venue: event.venue,
            category: event.category,
            starts_at: toLocalInput(event.starts_at),
            ticket_price: String(event.ticket_price),
            seats_available: String(event.seats_available),
          }
        : BLANK,
    )
  }, [open, event])

  const setField = (field) => (changeEvent) =>
    setForm((current) => ({ ...current, [field]: changeEvent.target.value }))

  const submit = async (submitEvent) => {
    submitEvent.preventDefault()
    setSaving(true)
    setError('')
    const payload = {
      event_code: form.event_code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      starts_at: new Date(form.starts_at).toISOString(),
      ticket_price: Number(form.ticket_price),
      seats_available: Number(form.seats_available),
    }
    try {
      const saved = isEdit
        ? await api.events.update(event.id, payload, token)
        : await api.events.create(payload, token)
      onSaved(saved, isEdit)
      onClose()
    } catch (apiError) {
      setError(apiError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit event' : 'Add a new event'}
      description={
        isEdit
          ? 'Change any field and save. The event code must stay unique.'
          : 'Give it a unique code, a time in the future and a seat count.'
      }
      onClose={onClose}
      width="max-w-2xl"
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="event_code">
              Event code
            </label>
            <input
              id="event_code"
              className="field font-mono uppercase"
              placeholder="CONC-2026-09"
              value={form.event_code}
              onChange={setField('event_code')}
              required
              minLength={3}
            />
          </div>
          <div>
            <label className="label" htmlFor="category">
              Category
            </label>
            <select id="category" className="field" value={form.category} onChange={setField('category')}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category} className="bg-ink-900">
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="name">
            Event name
          </label>
          <input
            id="name"
            className="field"
            placeholder="Midnight Fusion Live"
            value={form.name}
            onChange={setField('name')}
            required
            minLength={3}
          />
        </div>

        <div>
          <label className="label" htmlFor="venue">
            Venue
          </label>
          <input
            id="venue"
            className="field"
            placeholder="Phoenix Arena, Pune"
            value={form.venue}
            onChange={setField('venue')}
            required
            minLength={2}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className="label" htmlFor="starts_at">
              Starts at
            </label>
            <input
              id="starts_at"
              type="datetime-local"
              className="field"
              value={form.starts_at}
              onChange={setField('starts_at')}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="ticket_price">
              Ticket price (INR)
            </label>
            <input
              id="ticket_price"
              type="number"
              min="0"
              step="0.01"
              className="field"
              placeholder="1499"
              value={form.ticket_price}
              onChange={setField('ticket_price')}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="seats_available">
              Seats available
            </label>
            <input
              id="seats_available"
              type="number"
              min="0"
              className="field"
              placeholder="120"
              value={form.seats_available}
              onChange={setField('seats_available')}
              required
            />
          </div>
        </div>

        {error ? (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create event'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
