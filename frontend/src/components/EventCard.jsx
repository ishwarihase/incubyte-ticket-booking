import {
  categoryStyle,
  dayOf,
  formatPrice,
  monthOf,
  relativeToNow,
  titleCase,
} from '../lib/format.js'
import { IconCalendar, IconPin, IconUsers } from './icons.jsx'

function seatsTone(seats) {
  if (seats <= 0) return 'text-rose-300'
  if (seats <= 20) return 'text-amber-300'
  return 'text-mint-300'
}

export default function EventCard({ event, onBook, index = 0 }) {
  const style = categoryStyle(event.category)
  const soldOut = event.is_sold_out || event.seats_available <= 0
  const started = event.is_past
  const disabled = soldOut || started

  return (
    <article
      className="group surface flex flex-col overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:border-white/20 animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className={`relative h-28 bg-gradient-to-br ${style.poster}`}>
        <div className="absolute inset-0 opacity-[0.18] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:14px_14px]" />
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className={`chip border ${style.ring} ${style.text} bg-ink-950/50 uppercase tracking-wider`}>
            {titleCase(event.category)}
          </span>
          <span className="chip border-white/10 bg-ink-950/50 font-mono text-[10px] text-slate-400">
            {event.event_code}
          </span>
        </div>
        <div className="absolute bottom-3 right-4 rounded-xl border border-white/15 bg-ink-950/70 px-3 py-1.5 text-center backdrop-blur">
          <p className="text-lg font-bold leading-none text-white">{dayOf(event.starts_at)}</p>
          <p className="mt-0.5 text-[10px] font-semibold tracking-widest text-slate-400">
            {monthOf(event.starts_at)}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-white">
          {event.name}
        </h3>

        <div className="mt-2.5 space-y-1.5 text-xs text-slate-400">
          <p className="flex items-center gap-1.5">
            <IconPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <IconCalendar className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            {relativeToNow(event.starts_at)}
          </p>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/[0.07] pt-3.5">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">From</p>
            <p className="text-base font-semibold text-white">{formatPrice(event.ticket_price)}</p>
          </div>
          <p className={`flex items-center gap-1.5 text-xs font-medium ${seatsTone(event.seats_available)}`}>
            <IconUsers className="h-3.5 w-3.5" />
            {soldOut ? 'Sold out' : `${event.seats_available} left`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onBook(event)}
          disabled={disabled}
          className={disabled ? 'btn-ghost mt-4 w-full' : 'btn-primary mt-4 w-full'}
        >
          {started ? 'Already started' : soldOut ? 'Sold out' : 'Book tickets'}
        </button>
      </div>
    </article>
  )
}
