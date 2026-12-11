import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t border-white/[0.06] py-6">
        <p className="mx-auto max-w-6xl px-4 text-xs text-slate-500 sm:px-6">
          TicketBox - a TDD kata build with FastAPI, SQLite and React.
        </p>
      </footer>
    </div>
  )
}
