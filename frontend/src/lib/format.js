/** Display helpers shared by the pages. */

const TIME_ZONE = 'Asia/Kolkata'

const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: TIME_ZONE,
})

const dayFormat = new Intl.DateTimeFormat('en-IN', { day: '2-digit', timeZone: TIME_ZONE })
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: TIME_ZONE })

const priceFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

export const formatDateTime = (iso) => `${dateTimeFormat.format(new Date(iso))} IST`
export const formatDate = (iso) => dateFormat.format(new Date(iso))
export const formatPrice = (value) => priceFormat.format(Number(value ?? 0))
export const dayOf = (iso) => dayFormat.format(new Date(iso))
export const monthOf = (iso) => monthFormat.format(new Date(iso)).toUpperCase()

export function relativeToNow(iso) {
  const diffMs = new Date(iso).getTime() - Date.now()
  const days = Math.round(diffMs / 86_400_000)
  if (days < 0) return 'Already started'
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days < 30) return `In ${days} days`
  const months = Math.round(days / 30)
  return months === 1 ? 'In a month' : `In ${months} months`
}

export const CATEGORY_STYLES = {
  concert: {
    poster: 'from-fuchsia-500/35 via-violet-600/25 to-transparent',
    text: 'text-fuchsia-200',
    ring: 'border-fuchsia-300/25',
  },
  conference: {
    poster: 'from-sky-500/35 via-blue-600/25 to-transparent',
    text: 'text-sky-200',
    ring: 'border-sky-300/25',
  },
  sports: {
    poster: 'from-emerald-500/35 via-teal-600/25 to-transparent',
    text: 'text-emerald-200',
    ring: 'border-emerald-300/25',
  },
  theatre: {
    poster: 'from-amber-500/35 via-orange-600/25 to-transparent',
    text: 'text-amber-200',
    ring: 'border-amber-300/25',
  },
  workshop: {
    poster: 'from-cyan-500/35 via-sky-600/25 to-transparent',
    text: 'text-cyan-200',
    ring: 'border-cyan-300/25',
  },
  comedy: {
    poster: 'from-rose-500/35 via-pink-600/25 to-transparent',
    text: 'text-rose-200',
    ring: 'border-rose-300/25',
  },
  default: {
    poster: 'from-slate-400/25 via-slate-600/20 to-transparent',
    text: 'text-slate-200',
    ring: 'border-white/15',
  },
}

export const categoryStyle = (category) => CATEGORY_STYLES[category] ?? CATEGORY_STYLES.default

export const titleCase = (value = '') => value.charAt(0).toUpperCase() + value.slice(1)

export const initialsOf = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
