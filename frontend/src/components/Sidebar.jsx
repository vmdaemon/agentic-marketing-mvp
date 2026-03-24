export default function Sidebar({ active, onNavigate }) {
  const items = [
    { key: 'campaigns', label: 'Campaigns' },
    { key: 'templates', label: 'Templates' },
    { key: 'contacts', label: 'Contacts' },
    { key: 'analytics', label: 'Analytics' },
    { key: 'sms_logs', label: 'SMS Logs' },
  ]

  return (
    <aside className="hidden w-[280px] flex-shrink-0 flex-col justify-between border-r border-[rgba(0,200,5,0.45)] bg-black px-6 py-10 lg:flex">
      <div className="space-y-10">
        <div>
          <div className="text-xs uppercase tracking-[0.35em] text-[rgba(255,255,255,0.6)]">AMC</div>
          <div className="mt-2 text-2xl font-semibold text-white">Agentic Marketing Campaign</div>
          <p className="mt-3 max-w-[220px] text-xs leading-relaxed text-[rgba(255,255,255,0.7)]">
            Operate high-impact lifecycle campaigns with precision controls and real-time intelligence.
          </p>
        </div>

        <nav className="space-y-2">
          {items.map((it) => {
            const isActive = active === it.key
            return (
              <button
                key={it.key}
                onClick={() => onNavigate(it.key)}
                className={`group flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[rgba(0,200,5,0.18)] text-white shadow-[0_22px_42px_rgba(0,200,5,0.25)] border border-[rgba(0,200,5,0.4)]'
                    : 'text-[rgba(255,255,255,0.75)] hover:bg-[rgba(0,200,5,0.12)] hover:text-white border border-transparent'
                }`}
              >
                <span>{it.label}</span>
                {isActive ? <span className="text-xs font-semibold text-[var(--lp-accent)]">Active</span> : null}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="rounded-2xl border border-[rgba(0,200,5,0.35)] bg-[rgba(0,200,5,0.1)] p-4">
        <div className="text-sm font-semibold text-white">Operating Status</div>
        <p className="mt-2 text-xs leading-relaxed text-[rgba(255,255,255,0.75)]">
          Agent cycles: healthy · Analytics sync: live · Delivery systems: simulated
        </p>
      </div>
    </aside>
  )
}
