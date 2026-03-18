import { useEffect, useMemo, useState } from 'react'
import { apiDelete, apiGet, apiPost } from '../lib/api'

const INDUSTRY_ORDER = ['hotels', 'banking', 'retail', 'utilities', 'manufacturing', 'restaurant', 'education', 'general']

const INDUSTRY_META = {
  hotels: {
    label: 'Hotels & Hospitality',
    shortLabel: 'Hotels',
    badgeClass: 'bg-[rgba(227,179,65,0.14)] text-[#f2ca47] border border-[rgba(227,179,65,0.32)]',
    barColor: '#f2ca47',
  },
  banking: {
    label: 'Banking & Financial Services',
    shortLabel: 'Banking',
    badgeClass: 'bg-[rgba(34,71,140,0.18)] text-[#6fa3ff] border border-[rgba(34,71,140,0.35)]',
    barColor: '#6fa3ff',
  },
  retail: {
    label: 'Retail',
    shortLabel: 'Retail',
    badgeClass: 'bg-[rgba(127,90,255,0.18)] text-[#b7a0ff] border border-[rgba(127,90,255,0.35)]',
    barColor: '#b7a0ff',
  },
  utilities: {
    label: 'Utilities',
    shortLabel: 'Utilities',
    badgeClass: 'bg-[rgba(34,180,115,0.18)] text-[#63f0b9] border border-[rgba(34,180,115,0.32)]',
    barColor: '#63f0b9',
  },
  manufacturing: {
    label: 'Manufacturing & Construction',
    shortLabel: 'Manufacturing',
    badgeClass: 'bg-[rgba(255,145,64,0.18)] text-[#ffb678] border border-[rgba(255,145,64,0.32)]',
    barColor: '#ffb678',
  },
  restaurant: {
    label: 'Restaurants & F&B',
    shortLabel: 'Restaurants',
    badgeClass: 'bg-[rgba(239,68,68,0.18)] text-[#ff9d9d] border border-[rgba(239,68,68,0.32)]',
    barColor: '#ff9d9d',
  },
  education: {
    label: 'Tutoring & Education',
    shortLabel: 'Tutoring',
    badgeClass: 'bg-[rgba(34,178,195,0.18)] text-[#73efff] border border-[rgba(34,178,195,0.32)]',
    barColor: '#73efff',
  },
  general: {
    label: 'General',
    shortLabel: 'General',
    badgeClass: 'bg-[rgba(233,240,245,0.1)] text-[rgba(233,240,245,0.85)] border border-[rgba(233,240,245,0.18)]',
    barColor: '#c9d6e2',
  },
}

const SEGMENT_LABELS = {
  champions: 'Champions',
  engaged: 'Engaged',
  at_risk: 'At Risk',
  lost: 'Lost',
  new: 'New',
}

const SEGMENT_CLASSES = {
  champions: 'bg-[rgba(0,200,5,0.2)] text-[var(--lp-accent)] border border-[rgba(0,200,5,0.35)]',
  engaged: 'bg-[rgba(101,240,255,0.18)] text-[#65f0ff] border border-[rgba(101,240,255,0.32)]',
  at_risk: 'bg-[rgba(255,193,7,0.18)] text-[#ffd152] border border-[rgba(255,193,7,0.32)]',
  lost: 'bg-[rgba(255,95,122,0.16)] text-[#ff6b7d] border border-[rgba(255,95,122,0.3)]',
  new: 'bg-[rgba(127,90,255,0.18)] text-[#b7a0ff] border border-[rgba(127,90,255,0.32)]',
  default: 'bg-[rgba(233,240,245,0.12)] text-[rgba(233,240,245,0.75)] border border-[rgba(233,240,245,0.2)]',
}

const SEGMENT_SET = new Set(Object.keys(SEGMENT_LABELS))

const ENGAGEMENT_FILTERS = [
  { value: 'All', label: 'Engagement: All' },
  { value: 'high', label: 'High (≥ 70%)' },
  { value: 'medium', label: 'Medium (30%-69%)' },
  { value: 'low', label: 'Low (< 30%)' },
]

const INITIAL_FORM = { name: '', email: '', phone: '', company: '', tags: '', industry: 'hotels' }

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

function getSegment(tags = []) {
  return tags.find((tag) => SEGMENT_SET.has(tag)) || null
}

function formatTag(tag) {
  return tag
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function formatDate(value) {
  if (!value) return '—'
  try {
    return DATE_FORMAT.format(new Date(value))
  } catch {
    return '—'
  }
}

function IndustryBadge({ industry }) {
  const key = (industry || 'general').toLowerCase()
  const meta = INDUSTRY_META[key] || INDUSTRY_META.general
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${meta.badgeClass}`}>
      {meta.shortLabel}
    </span>
  )
}

function SegmentBadge({ segment }) {
  if (!segment) {
    return (
      <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${SEGMENT_CLASSES.default}`}>
        Unclassified
      </span>
    )
  }
  const cls = SEGMENT_CLASSES[segment] || SEGMENT_CLASSES.default
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${cls}`}>
      {SEGMENT_LABELS[segment] || segment}
    </span>
  )
}

function engagementColor(score) {
  if (score >= 0.7) return '#21f375'
  if (score >= 0.3) return '#ffd152'
  return '#ff6b7d'
}

function EngagementBar({ score }) {
  const percent = Math.max(0, Math.min(100, Math.round(score * 100)))
  const color = engagementColor(score)
  return (
    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]">
      <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: color }} />
    </div>
  )
}

export default function ContactList() {
  const [contacts, setContacts] = useState([])
  const [error, setError] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [industryFilter, setIndustryFilter] = useState('All')
  const [segmentFilter, setSegmentFilter] = useState('All')
  const [engagementFilter, setEngagementFilter] = useState('All')

  async function load() {
    const data = await apiGet('/api/contacts')
    setContacts(data)
  }

  useEffect(() => {
    load().catch((e) => setError(String(e)))
  }, [])

  async function create(e) {
    e.preventDefault()
    try {
      setError(null)
      await apiPost('/api/contacts', {
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        company: form.company || null,
        industry: form.industry,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      })
      setForm(INITIAL_FORM)
      await load()
    } catch (e2) {
      setError(String(e2))
    }
  }

  async function remove(id) {
    try {
      await apiDelete(`/api/contacts/${id}`)
      await load()
    } catch (e) {
      setError(String(e))
    }
  }

  const industryOptions = useMemo(() => {
    const present = new Set(contacts.map((c) => (c.industry || 'general').toLowerCase()))
    const ordered = INDUSTRY_ORDER.filter((key) => present.has(key))
    const extras = Array.from(present).filter((key) => !INDUSTRY_ORDER.includes(key))
    return ['All', ...ordered, ...extras]
  }, [contacts])

  const visibleContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const industryKey = (contact.industry || 'general').toLowerCase()
      const segment = getSegment(contact.tags)
      const score = Number(contact.engagement_score || 0)

      if (industryFilter !== 'All' && industryKey !== industryFilter) return false
      if (segmentFilter !== 'All' && segment !== segmentFilter) return false
      if (engagementFilter === 'high' && score < 0.7) return false
      if (engagementFilter === 'medium' && (score < 0.3 || score >= 0.7)) return false
      if (engagementFilter === 'low' && score >= 0.3) return false
      return true
    })
  }, [contacts, engagementFilter, industryFilter, segmentFilter])

  const industryTotals = useMemo(() => {
    const totals = new Map()
    contacts.forEach((contact) => {
      const key = (contact.industry || 'general').toLowerCase()
      totals.set(key, (totals.get(key) || 0) + 1)
    })
    return Array.from(totals.entries()).sort((a, b) => {
      const orderA = INDUSTRY_ORDER.indexOf(a[0])
      const orderB = INDUSTRY_ORDER.indexOf(b[0])
      if (orderA === -1 && orderB === -1) return b[1] - a[1]
      if (orderA === -1) return 1
      if (orderB === -1) return -1
      return orderA - orderB
    })
  }, [contacts])

  const totalContacts = contacts.length

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,3.2fr)_minmax(0,1.3fr)]">
      <div className="space-y-6">
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.28em] text-[rgba(233,240,245,0.58)]">Audience Intelligence</div>
              <div className="mt-2 text-xl font-semibold text-white">Contacts</div>
              <div className="mt-1 text-xs text-[rgba(233,240,245,0.6)]">
                {visibleContacts.length} of {totalContacts} contacts shown · Filters update in real time
              </div>
            </div>
            <div className="inline-flex rounded-full border border-[rgba(0,200,5,0.35)] bg-[rgba(0,200,5,0.12)] px-4 py-2 text-xs font-semibold text-[var(--lp-accent)]">
              Total Contacts · {totalContacts}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label className="flex flex-col text-[11px] font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">
              Industry
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.32)] px-4 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
              >
                {industryOptions.map((value) => {
                  if (value === 'All') {
                    return (
                      <option key="All" value="All">
                        All industries
                      </option>
                    )
                  }
                  const meta = INDUSTRY_META[value] || INDUSTRY_META.general
                  return (
                    <option key={value} value={value}>
                      {meta.label}
                    </option>
                  )
                })}
              </select>
            </label>
            <label className="flex flex-col text-[11px] font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">
              Segment
              <select
                value={segmentFilter}
                onChange={(e) => setSegmentFilter(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.32)] px-4 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
              >
                <option value="All">All segments</option>
                {Object.entries(SEGMENT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col text-[11px] font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">
              Engagement
              <select
                value={engagementFilter}
                onChange={(e) => setEngagementFilter(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.32)] px-4 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
              >
                {ENGAGEMENT_FILTERS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {error ? <div className="mt-4 rounded-2xl border border-[rgba(255,95,122,0.4)] bg-[rgba(255,95,122,0.12)] px-4 py-3 text-xs text-[#ff6b7d]">{error}</div> : null}
        </div>

        <div className="glass-panel overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-[rgba(233,240,245,0.85)]">
              <thead className="bg-[rgba(255,255,255,0.05)] text-xs uppercase tracking-[0.16em] text-[rgba(233,240,245,0.58)]">
                <tr>
                  <th className="px-5 py-3 font-normal">Contact</th>
                  <th className="px-5 py-3 font-normal">Segment &amp; Engagement</th>
                  <th className="px-5 py-3 font-normal">Recent Activity</th>
                  <th className="px-5 py-3 font-normal">Tags</th>
                  <th className="px-5 py-3 font-normal text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(255,255,255,0.05)]">
                {visibleContacts.map((contact) => {
                  const segment = getSegment(contact.tags || [])
                  const score = Number(contact.engagement_score || 0)
                  const percent = Math.round(score * 100)
                  const segmentTags = (contact.tags || []).filter((tag) => !SEGMENT_SET.has(tag))
                  return (
                    <tr key={contact.id} className="transition hover:bg-[rgba(255,255,255,0.04)]">
                      <td className="px-5 py-4 align-top">
                        <div className="flex flex-col gap-2">
                          <IndustryBadge industry={contact.industry} />
                          <div className="text-sm font-semibold text-white">{contact.name}</div>
                          {contact.company ? (
                            <div className="text-xs text-[rgba(233,240,245,0.68)]">{contact.company}</div>
                          ) : null}
                          <div className="text-xs text-[rgba(233,240,245,0.68)]">{contact.email}</div>
                          {contact.phone ? (
                            <div className="text-xs text-[rgba(233,240,245,0.6)]">Phone · {contact.phone}</div>
                          ) : null}
                          <div className="text-[11px] text-[rgba(233,240,245,0.55)]">
                            Created · {formatDate(contact.created_at)}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <SegmentBadge segment={segment} />
                        <div className="mt-3 text-xs text-[rgba(233,240,245,0.68)]">
                          Engagement score: <span className="font-semibold text-white">{percent}%</span>
                        </div>
                        <EngagementBar score={score} />
                        <div className="mt-2 text-[11px] text-[rgba(233,240,245,0.55)]">
                          Total campaigns received: {contact.total_campaigns_received}
                        </div>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <div className="space-y-2 text-xs text-[rgba(233,240,245,0.7)]">
                          <div>
                            Last opened:{' '}
                            <span className="font-medium text-white">{formatDate(contact.last_opened_at)}</span>
                          </div>
                          <div>
                            Last clicked:{' '}
                            <span className="font-medium text-white">{formatDate(contact.last_clicked_at)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <div className="flex flex-wrap gap-2">
                          {segmentTags.length > 0
                            ? segmentTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="inline-flex items-center rounded-full border border-[rgba(255,255,255,0.12)] bg-[rgba(0,0,0,0.28)] px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-[rgba(233,240,245,0.75)]"
                                >
                                  {formatTag(tag)}
                                </span>
                              ))
                            : (
                                <span className="text-xs text-[rgba(233,240,245,0.55)]">—</span>
                              )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right align-top">
                        <button
                          onClick={() => remove(contact.id)}
                          className="rounded-full border border-[rgba(255,255,255,0.18)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(255,95,122,0.45)] hover:text-[#ff5f7a]"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {visibleContacts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-6 text-center text-sm text-[rgba(233,240,245,0.65)]">
                      No contacts match your filters. Adjust filters to see more of the seeded dataset.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="glass-panel rounded-3xl p-6">
          <div className="text-xs uppercase tracking-[0.28em] text-[rgba(233,240,245,0.6)]">Industry Mix</div>
          <div className="mt-2 text-lg font-semibold text-white">Contact Distribution</div>
          <div className="mt-4 space-y-3">
            {industryTotals.map(([key, count]) => {
              const meta = INDUSTRY_META[key] || INDUSTRY_META.general
              const percent = totalContacts ? Math.round((count / totalContacts) * 100) : 0
              return (
                <div key={key} className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.28)] p-3">
                  <div className="flex items-center justify-between text-sm text-white">
                    <span>{meta.label}</span>
                    <span>{count}</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]">
                    <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: meta.barColor }} />
                  </div>
                  <div className="mt-1 text-[11px] text-[rgba(233,240,245,0.58)]">{percent}% of database</div>
                </div>
              )
            })}
            {industryTotals.length === 0 ? (
              <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.28)] p-3 text-sm text-[rgba(233,240,245,0.68)]">
                No contacts seeded yet.
              </div>
            ) : null}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6">
          <div className="mb-3 text-sm font-semibold text-white">Add Contact</div>
          <div className="mb-3 text-xs text-[rgba(233,240,245,0.6)]">
            Capture quick overrides or demo additions. Industry + engagement rules will auto-classify behavior.
          </div>
          <form onSubmit={create} className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <input
              className="rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              type="email"
              className="rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              className="rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
              placeholder="Phone (+1-XXX-XXX-XXXX)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <input
              className="rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
              placeholder="Company (optional)"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
            <div className="lg:col-span-2">
              <label className="flex flex-col text-[11px] font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.55)]">
                Industry
                <select
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  className="mt-2 w-full rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
                >
                  {Object.keys(INDUSTRY_META).map((key) => (
                    <option key={key} value={key}>
                      {INDUSTRY_META[key].label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="lg:col-span-2">
              <textarea
                className="h-20 w-full rounded-xl border border-[rgba(0,200,5,0.18)] bg-[rgba(16,30,48,0.8)] px-3 py-2 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
                placeholder="Tags (comma separated, e.g. vip, loyalty_gold)"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
              />
            </div>
            <button className="pill-button lg:col-span-2 px-4 py-2 text-sm">Create Contact</button>
          </form>
        </div>
      </div>
    </div>
  )
}
