import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import Modal from './Modal.jsx'

export default function AddSeatsModal({ open, event, onClose, onSaved }) {
  const { token } = useAuth()
  const [seats, setSeats] = useState('50')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setSeats('50')
      setError('')
    }
  }, [open, event?.id])

  if (!event) return null

  const added = Number(seats) || 0
  const total = event.seats_available + added

  const submit = async (submitEvent) => {
    submitEvent.preventDefault()
    setSaving(true)
    setError('')
    try {
      const saved = await api.events.addSeats(event.id, Number(seats), token)
      onSaved(saved)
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
      title="Add seats"
      description={`${event.name} - ${event.seats_available} seats available now.`}
      onClose={onClose}
      width="max-w-md"
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="seats">
            Seats to add
          </label>
          <input
            id="seats"
            type="number"
            min="1"
            className="field"
            value={seats}
            onChange={(changeEvent) => setSeats(changeEvent.target.value)}
            required
          />
          <div className="mt-2 flex gap-1.5">
            {[25, 50, 100, 200].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setSeats(String(value))}
                className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-slate-400 transition hover:text-white"
              >
                +{value}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-gradient-to-r from-mint-500/10 to-transparent px-4 py-3 text-sm">
          <span className="text-slate-300">New total</span>
          <span className="font-semibold text-white">{total} seats</span>
        </div>

        {error ? (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Adding...' : `Add ${added || 0} seats`}
          </button>
        </div>
      </form>
    </Modal>
  )
}
