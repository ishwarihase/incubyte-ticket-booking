/** Inline SVG icons, so the app needs no icon font or network request. */

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const IconTicket = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M4 9V7a2 2 0 012-2h12a2 2 0 012 2v2a2.5 2.5 0 000 6v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2.5 2.5 0 000-6z" />
    <path d="M12 8v8" strokeDasharray="2 3" />
  </svg>
)

export const IconCalendar = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
)

export const IconPin = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M12 21s7-5.4 7-11a7 7 0 10-14 0c0 5.6 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.6" />
  </svg>
)

export const IconSearch = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
)

export const IconUsers = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M16 19v-1.5a4 4 0 00-4-4H7a4 4 0 00-4 4V19" />
    <circle cx="9.5" cy="7.5" r="3.5" />
    <path d="M21 19v-1.5a4 4 0 00-3-3.87M16.5 4.2a3.5 3.5 0 010 6.6" />
  </svg>
)

export const IconPlus = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const IconMinus = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M5 12h14" />
  </svg>
)

export const IconEdit = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M4 20h4l10-10a2.5 2.5 0 00-3.5-3.5L4.5 16.5 4 20z" />
  </svg>
)

export const IconTrash = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
  </svg>
)

export const IconLogout = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3" />
    <path d="M10 8l-4 4 4 4M6 12h9" />
  </svg>
)

export const IconCheck = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M5 13l4 4L19 7" />
  </svg>
)

export const IconClose = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

export const IconSpark = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
  </svg>
)

export const IconArrowRight = (props) => (
  <svg viewBox="0 0 24 24" {...base} {...props}>
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
)
