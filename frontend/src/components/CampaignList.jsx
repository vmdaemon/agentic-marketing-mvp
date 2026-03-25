import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'

function Badge({ status }) {
  const base = 'inline-flex rounded-full px-3 py-1 text-[11px] font-semibold'
  const cls =
    status === 'Sent'
      ? 'bg-[rgba(0,200,5,0.2)] text-[var(--lp-accent)] border border-[rgba(0,200,5,0.35)]'
      : status === 'Scheduled'
        ? 'bg-[rgba(101,240,255,0.18)] text-[#65f0ff] border border-[rgba(101,240,255,0.35)]'
        : status === 'Paused'
          ? 'bg-[rgba(255,215,0,0.18)] text-[#ffd700] border border-[rgba(255,215,0,0.35)]'
          : 'bg-[rgba(233,240,245,0.12)] text-[rgba(233,240,245,0.8)] border border-[rgba(233,240,245,0.18)]'
  return <span className={`${base} ${cls}`}>{status}</span>
}

export default function CampaignList({ onSelect }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState(null)

  async function load() {
    const data = await apiGet('/api/campaigns')
    setItems(data)
  }

  useEffect(() => {
    load().catch((e) => setError(String(e)))
  }, [])

  return (
    <div className="glass-panel rounded-3xl">
      <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] px-4 py-3">
        <div className="text-sm font-semibold text-white">Campaigns</div>
        <button
          onClick={() => load().catch((e) => setError(String(e)))}
          className="rounded-full border border-[rgba(255,255,255,0.12)] px-3 py-1.5 text-[11px] text-[rgba(233,240,245,0.78)] transition hover:border-[rgba(0,200,5,0.45)] hover:text-white"
        >
          Refresh
        </button>
      </div>
      {error ? <div className="px-4 py-3 text-xs text-[#ff6b7d]">{error}</div> : null}
      <div className="divide-y divide-[rgba(255,255,255,0.05)]">
        {items.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect?.(c)}
            className="w-full px-4 py-4 text-left transition hover:bg-[rgba(255,255,255,0.04)]"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-white">{c.name}</div>
              <Badge status={c.status} />
            </div>
            <div className="mt-1 text-xs text-[rgba(233,240,245,0.65)]">Segment: {c.segment}</div>
            {c.sent_at ? (
              <div className="mt-1 text-xs text-[rgba(233,240,245,0.75)]">
                Sent at: {new Date(c.sent_at).toLocaleString()}
              </div>
            ) : c.scheduled_at ? (
              <div className="mt-1 text-xs text-[rgba(233,240,245,0.75)]">
                Scheduled for: {new Date(c.scheduled_at).toLocaleString()}
              </div>
            ) : null}
            <div className="mt-2 line-clamp-2 text-xs text-[rgba(233,240,245,0.8)]">Goal: {c.goal}</div>
          </button>
        ))}
        {items.length === 0 ? (
          <div className="px-4 py-6 text-sm text-[rgba(233,240,245,0.6)]">No campaigns yet.</div>
        ) : null}
      </div>
    </div>
  )
}
