import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { apiGet } from '../lib/api'

export default function Analytics() {
  const [items, setItems] = useState([])
  const [error, setError] = useState(null)

  async function load() {
    const data = await apiGet('/api/campaigns/analytics/all')
    setItems(data)
  }

  useEffect(() => {
    load().catch((e) => setError(String(e)))
  }, [])

  const chartData = useMemo(() => {
    // show most recent 10 analytics points
    return items.slice(0, 10).map((a) => ({
      name: `#${a.campaign_id}`,
      openRate: Math.round(a.open_rate * 1000) / 10,
      clickRate: Math.round(a.click_rate * 1000) / 10,
      unsubRate: Math.round(a.unsubscribe_rate * 1000) / 10,
      smsDelivery: Math.round(a.sms_delivery_rate * 1000) / 10,
    }))
  }, [items])

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-[0.28em] text-[rgba(233,240,245,0.55)]">Insights</div>
            <div className="mt-2 text-lg font-semibold text-white">Performance Analytics (Mock)</div>
            <div className="text-xs text-[rgba(233,240,245,0.6)]">Generated when a campaign is sent.</div>
          </div>
          <button
            onClick={() => load().catch((e) => setError(String(e)))}
            className="rounded-full border border-[rgba(255,255,255,0.12)] px-4 py-2 text-xs text-[rgba(233,240,245,0.78)] transition hover:border-[rgba(0,200,5,0.45)] hover:text-white"
          >
            Refresh
          </button>
        </div>
        {error ? <div className="mt-3 text-xs text-[#ff6b7d]">{error}</div> : null}
      </div>

      <div className="glass-panel h-80 rounded-3xl p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(233,240,245,0.08)" />
            <XAxis dataKey="name" stroke="rgba(233,240,245,0.55)" />
            <YAxis stroke="rgba(233,240,245,0.55)" />
            <Tooltip
              contentStyle={{
                background: 'rgba(12,24,38,0.92)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '16px',
                color: '#e9f0f5',
              }}
            />
            <Legend wrapperStyle={{ color: '#e9f0f5' }} />
            <Bar dataKey="openRate" fill="#18ff6d" name="Open Rate (%)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="clickRate" fill="#00c805" name="Click Rate (%)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="unsubRate" fill="#ff5f7a" name="Unsubscribe Rate (%)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="smsDelivery" fill="#65f0ff" name="SMS Delivery (%)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-panel rounded-3xl">
        <div className="border-b border-[rgba(255,255,255,0.05)] px-4 py-3 text-sm font-semibold text-white">Recent Events</div>
        <div className="divide-y divide-[rgba(255,255,255,0.05)]">
          {items.slice(0, 12).map((a) => (
            <div key={a.id} className="px-4 py-4 text-xs text-[rgba(233,240,245,0.8)]">
              <div className="text-[rgba(233,240,245,0.65)]">Campaign #{a.campaign_id}</div>
              <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
                <div>Open: {(a.open_rate * 100).toFixed(1)}%</div>
                <div>Click: {(a.click_rate * 100).toFixed(1)}%</div>
                <div>Unsub: {(a.unsubscribe_rate * 100).toFixed(2)}%</div>
                <div>SMS: {(a.sms_delivery_rate * 100).toFixed(1)}%</div>
              </div>
            </div>
          ))}
          {items.length === 0 ? (
            <div className="px-4 py-6 text-sm text-[rgba(233,240,245,0.6)]">No analytics yet. Send a campaign.</div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
