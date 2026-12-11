export default function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-slate-400">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/15 border-t-accent-400" />
      {label}
    </div>
  )
}
