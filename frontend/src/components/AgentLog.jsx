import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'

export default function AgentLog() {
  const [items, setItems] = useState([])
  const [error, setError] = useState(null)

  async function load() {
    try {
      setError(null)
      const data = await apiGet('/api/agent/activity?limit=50')
      setItems(data)
    } catch (e) {
      setError(String(e))
    }
  }

  useEffect(() => {
    load()
    const t = setInterval(load, 1500)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="glass-panel rounded-3xl border border-[rgba(255,255,255,0.05)]">
      <div className="border-b border-[rgba(255,255,255,0.05)] px-4 py-3 text-sm font-semibold text-white">
        Agent Activity
      </div>
      <div className="max-h-80 overflow-auto px-4 py-4">
        {error ? <div className="text-xs text-[#ff6b7d]">{error}</div> : null}
        <ul className="space-y-3">
          {items.map((it) => {
            const timestamp = (() => {
              const raw = it.created_at
              if (!raw) return ''
              const iso = raw.endsWith('Z') ? raw : `${raw}Z`
              const parsed = new Date(iso)
              return Number.isNaN(parsed.getTime()) ? raw : parsed.toLocaleString()
            })()
            return (
              <li
                key={it.id}
                className="rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(12,24,38,0.65)] px-4 py-3 text-xs text-[rgba(233,240,245,0.8)]"
              >
                <div className="text-[11px] uppercase tracking-[0.2em] text-[rgba(233,240,245,0.55)]">
                  {timestamp}
                </div>
                <div className="mt-2 leading-relaxed">{it.message}</div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
