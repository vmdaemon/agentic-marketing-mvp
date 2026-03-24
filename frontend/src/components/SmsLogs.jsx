import { useEffect, useMemo, useState } from 'react'
import { apiGet } from '../lib/api'

export default function SmsLogs() {
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState('')
  const [provider, setProvider] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const quotaRemaining = useMemo(() => {
    const vals = rows.map((r) => r.quota_remaining).filter((v) => typeof v === 'number')
    if (vals.length === 0) return null
    return Math.min(...vals)
  }, [rows])

  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      try {
        setError(null)
        const qs = new URLSearchParams({
          ...(status ? { status } : {}),
          ...(provider ? { provider } : {}),
          limit: '200',
        }).toString()
        const data = await apiGet(`/api/sms/logs?${qs}`)
        if (alive) setRows(Array.isArray(data) ? data : [])
      } catch (e) {
        if (alive) setError(String(e))
      } finally {
        if (alive) setLoading(false)
      }
    }
    load()
    return () => {
      alive = false
    }
  }, [status, provider])

  return (
    <div className="glass-panel rounded-3xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-[rgba(233,240,245,0.55)]">Analytics</div>
          <div className="mt-2 text-xl font-semibold text-white">SMS Logs</div>
          <div className="mt-2 text-sm text-[rgba(233,240,245,0.68)]">
            Delivery attempts across providers (Twilio/Textbelt/Mock).
          </div>
        </div>
        {typeof quotaRemaining === 'number' ? (
          <div className="rounded-2xl border border-[rgba(0,200,5,0.35)] bg-[rgba(0,200,5,0.12)] px-4 py-3 text-xs text-white">
            <div className="text-[11px] uppercase tracking-[0.22em] text-[rgba(233,240,245,0.7)]">Textbelt quota</div>
            <div className="mt-1 text-sm font-semibold text-[var(--lp-accent)]">{quotaRemaining} remaining</div>
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <select
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.6)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)]"
        >
          <option value="">All providers</option>
          <option value="twilio">Twilio</option>
          <option value="textbelt">Textbelt</option>
          <option value="mock">Mock</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.6)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)]"
        >
          <option value="">All statuses</option>
          <option value="mock_sent">mock_sent</option>
          <option value="queued">queued</option>
          <option value="sent">sent</option>
          <option value="delivered">delivered</option>
          <option value="undelivered">undelivered</option>
          <option value="failed">failed</option>
          <option value="blocked">blocked</option>
        </select>
        <div className="text-xs text-[rgba(233,240,245,0.6)]">
          {loading ? 'Loading…' : `${rows.length} rows`}
        </div>
      </div>

      {error ? <div className="mt-3 text-xs text-[#ff6b7d]">{error}</div> : null}

      <div className="mt-5 overflow-hidden rounded-2xl border border-[rgba(255,255,255,0.08)]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[rgba(12,24,38,0.75)] text-[rgba(233,240,245,0.7)]">
            <tr>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(255,255,255,0.06)] bg-[rgba(12,24,38,0.55)] text-[rgba(233,240,245,0.85)]">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-semibold text-white">{r.contact_name}</td>
                <td className="px-4 py-3">{r.to_phone}</td>
                <td className="px-4 py-3">{r.provider}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full border px-2 py-1 text-[11px] font-semibold ${
                      r.status === 'delivered' || r.status === 'mock_sent'
                        ? 'border-[rgba(0,200,5,0.35)] bg-[rgba(0,200,5,0.12)] text-[var(--lp-accent)]'
                        : r.status === 'failed'
                          ? 'border-[rgba(255,107,125,0.35)] bg-[rgba(255,107,125,0.12)] text-[#ff6b7d]'
                          : r.status === 'blocked'
                            ? 'border-[rgba(246,193,119,0.35)] bg-[rgba(246,193,119,0.12)] text-[#f6c177]'
                            : 'border-[rgba(255,255,255,0.14)] text-[rgba(233,240,245,0.8)]'
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 max-w-[380px]">
                  <div className="truncate" title={r.body}>
                    {r.body}
                  </div>
                  {r.error_message ? (
                    <div className="mt-1 text-[11px] text-[#ff6b7d] truncate" title={r.error_message}>
                      {r.error_message}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-[11px] text-[rgba(233,240,245,0.7)]">{r.created_at}</td>
              </tr>
            ))}
            {rows.length === 0 && !loading ? (
              <tr>
                <td className="px-4 py-6 text-sm text-[rgba(233,240,245,0.6)]" colSpan={6}>
                  No SMS logs yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  )
}
