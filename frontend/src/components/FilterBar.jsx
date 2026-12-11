import { useEffect, useState } from 'react'
import { titleCase } from '../lib/format.js'
import { IconClose, IconSearch } from './icons.jsx'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'workshop', 'comedy']

export default function FilterBar({ filters, onChange, resultCount }) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [term, setTerm] = useState(filters.name)

  // Debounce typing so one keystroke does not mean one request.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (term !== filters.name) onChange({ ...filters, name: term })
    }, 320)
    return () => window.clearTimeout(timer)
  }, [term, filters, onChange])

  const setCategory = (category) => onChange({ ...filters, category })
  const setField = (field) => (event) => onChange({ ...filters, [field]: event.target.value })

  const advancedActive =
    Boolean(filters.venue) ||
    Boolean(filters.date_from) ||
    Boolean(filters.date_to) ||
    Boolean(filters.min_price) ||
    Boolean(filters.max_price)

  const clearAll = () => {
    setTerm('')
    onChange({
      name: '',
      category: '',
      venue: '',
      date_from: '',
      date_to: '',
      min_price: '',
      max_price: '',
    })
  }

  return (
    <div className="surface p-3 sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            className="field pl-9"
            placeholder="Search events by name"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            aria-label="Search events by name"
          />
          {term ? (
            <button
              type="button"
              onClick={() => setTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:bg-white/10 hover:text-white"
              aria-label="Clear search"
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced((current) => !current)}
            className={`btn-ghost whitespace-nowrap px-3.5 py-2.5 text-xs ${
              advancedActive ? 'border-accent-400/40 text-accent-200' : ''
            }`}
          >
            {showAdvanced ? 'Hide filters' : 'More filters'}
            {advancedActive ? <span className="h-1.5 w-1.5 rounded-full bg-accent-300" /> : null}
          </button>
          <span className="hidden whitespace-nowrap text-xs text-slate-500 sm:block">
            {resultCount} {resultCount === 1 ? 'event' : 'events'}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            filters.category === ''
              ? 'border-accent-400/50 bg-accent-500/15 text-accent-100'
              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-100'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setCategory(category)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              filters.category === category
                ? 'border-accent-400/50 bg-accent-500/15 text-accent-100'
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-100'
            }`}
          >
            {titleCase(category)}
          </button>
        ))}
      </div>

      {showAdvanced ? (
        <div className="mt-3 grid gap-3 border-t border-white/[0.07] pt-3 animate-fade-in sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label" htmlFor="venue">
              Venue
            </label>
            <input
              id="venue"
              className="field"
              placeholder="Any venue"
              value={filters.venue}
              onChange={setField('venue')}
            />
          </div>
          <div>
            <label className="label" htmlFor="date_from">
              From date
            </label>
            <input
              id="date_from"
              type="date"
              className="field"
              value={filters.date_from}
              onChange={setField('date_from')}
            />
          </div>
          <div>
            <label className="label" htmlFor="date_to">
              To date
            </label>
            <input
              id="date_to"
              type="date"
              className="field"
              value={filters.date_to}
              onChange={setField('date_to')}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label" htmlFor="min_price">
                Min price
              </label>
              <input
                id="min_price"
                type="number"
                min="0"
                className="field"
                placeholder="0"
                value={filters.min_price}
                onChange={setField('min_price')}
              />
            </div>
            <div>
              <label className="label" htmlFor="max_price">
                Max price
              </label>
              <input
                id="max_price"
                type="number"
                min="0"
                className="field"
                placeholder="Any"
                value={filters.max_price}
                onChange={setField('max_price')}
              />
            </div>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-medium text-slate-400 hover:text-white"
            >
              Clear all filters
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
