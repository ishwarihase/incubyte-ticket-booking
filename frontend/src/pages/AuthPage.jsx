import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { IconArrowRight, IconCheck, IconTicket } from '../components/icons.jsx'
import { useToast } from '../components/Toast.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const HIGHLIGHTS = [
  'Browse what is on this week in Pune, Mumbai and beyond',
  'Book in two taps, cancel before the doors open',
  'Admins manage events and seats from one place',
]

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) {
        await register(form.name.trim(), form.email.trim(), form.password)
        toast.success('Account created. Welcome to TicketBox.')
      } else {
        await login(form.email.trim(), form.password)
        toast.success('Signed in. Have a look around.')
      }
      navigate(location.state?.from ?? '/', { replace: true })
    } catch (apiError) {
      setError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 p-12 lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(45rem_30rem_at_20%_10%,rgba(109,91,255,0.35),transparent_65%),radial-gradient(35rem_25rem_at_80%_80%,rgba(22,191,149,0.22),transparent_60%)]" />
        <div className="relative flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 shadow-glow">
            <IconTicket className="h-5 w-5 text-white" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            Ticket<span className="text-accent-300">Box</span>
          </span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white">
            Your next great night out starts here.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Concerts, conferences, theatre and match days, all in one place. Pick your tickets, keep
            your bookings tidy, cancel without a phone call.
          </p>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-slate-300">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint-500/15 text-mint-300">
                  <IconCheck className="h-3 w-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          Built as a TDD kata: FastAPI, SQLite and React.
        </p>
      </section>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent-400 to-accent-600">
              <IconTicket className="h-5 w-5 text-white" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-white">
              Ticket<span className="text-accent-300">Box</span>
            </span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-white">
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            {isRegister
              ? 'It takes a minute, and then the events are yours.'
              : 'Sign in to book tickets and see your bookings.'}
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            {isRegister ? (
              <div>
                <label className="label" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  className="field"
                  autoComplete="name"
                  placeholder="Ravi Kumar"
                  value={form.name}
                  onChange={update('name')}
                  required
                  minLength={2}
                />
              </div>
            ) : null}

            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="field"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={update('email')}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="field"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
                value={form.password}
                onChange={update('password')}
                required
                minLength={isRegister ? 8 : undefined}
              />
            </div>

            {error ? (
              <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
                {error}
              </p>
            ) : null}

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? 'One moment...' : isRegister ? 'Create account' : 'Sign in'}
              {submitting ? null : <IconArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-400">
            {isRegister ? 'Already have an account?' : 'New to TicketBox?'}{' '}
            <Link
              to={isRegister ? '/login' : '/register'}
              className="font-semibold text-accent-300 underline-offset-4 hover:underline"
            >
              {isRegister ? 'Sign in' : 'Create one'}
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
