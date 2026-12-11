import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { initialsOf } from '../lib/format.js'
import { IconCalendar, IconLogout, IconSpark, IconTicket } from './icons.jsx'

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
  }`

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <NavLink to="/" className="mr-2 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 shadow-glow">
            <IconTicket className="h-5 w-5 text-white" />
          </span>
          <span className="text-base font-semibold tracking-tight text-white">
            Ticket<span className="text-accent-300">Box</span>
          </span>
        </NavLink>

        <nav className="hidden items-center gap-1 sm:flex">
          <NavLink to="/" end className={linkClass}>
            Events
          </NavLink>
          <NavLink to="/bookings" className={linkClass}>
            My Bookings
          </NavLink>
          {isAdmin ? (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          ) : null}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-3 sm:flex">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent-500/20 text-[11px] font-bold text-accent-200">
              {initialsOf(user?.name) || 'U'}
            </span>
            <span className="text-sm text-slate-200">{user?.name}</span>
            {isAdmin ? (
              <span className="chip border-mint-400/30 bg-mint-500/10 text-[10px] uppercase tracking-wider text-mint-300">
                Admin
              </span>
            ) : null}
          </div>
          <button type="button" onClick={logout} className="btn-ghost px-3 py-2" title="Sign out">
            <IconLogout className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>

      <nav className="flex items-center gap-1 border-t border-white/[0.06] px-3 py-2 sm:hidden">
        <NavLink to="/" end className={linkClass}>
          <span className="flex items-center gap-1.5">
            <IconCalendar className="h-4 w-4" /> Events
          </span>
        </NavLink>
        <NavLink to="/bookings" className={linkClass}>
          <span className="flex items-center gap-1.5">
            <IconTicket className="h-4 w-4" /> Bookings
          </span>
        </NavLink>
        {isAdmin ? (
          <NavLink to="/admin" className={linkClass}>
            <span className="flex items-center gap-1.5">
              <IconSpark className="h-4 w-4" /> Admin
            </span>
          </NavLink>
        ) : null}
      </nav>
    </header>
  )
}
