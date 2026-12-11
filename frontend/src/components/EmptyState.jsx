export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="surface flex flex-col items-center gap-3 px-6 py-14 text-center">
      {Icon ? (
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-400">
          <Icon className="h-6 w-6" />
        </span>
      ) : null}
      <h3 className="text-base font-semibold text-white">{title}</h3>
      {description ? <p className="max-w-sm text-sm text-slate-400">{description}</p> : null}
      {action}
    </div>
  )
}
