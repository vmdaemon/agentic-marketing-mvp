import { useMemo, useState } from 'react'
import templatesData from '../data/templates'

const INDUSTRY_STYLES = {
  Hotels: 'bg-[rgba(227,179,65,0.14)] text-[#f2ca47] border border-[rgba(227,179,65,0.32)]',
  Banking: 'bg-[rgba(34,71,140,0.18)] text-[#6fa3ff] border border-[rgba(34,71,140,0.35)]',
  Retail: 'bg-[rgba(127,90,255,0.18)] text-[#b7a0ff] border border-[rgba(127,90,255,0.35)]',
  Utilities: 'bg-[rgba(34,180,115,0.18)] text-[#63f0b9] border border-[rgba(34,180,115,0.32)]',
  Manufacturing: 'bg-[rgba(255,145,64,0.18)] text-[#ffb678] border border-[rgba(255,145,64,0.32)]',
  Restaurants: 'bg-[rgba(239,68,68,0.18)] text-[#ff9d9d] border border-[rgba(239,68,68,0.32)]',
  Tutoring: 'bg-[rgba(34,178,195,0.18)] text-[#73efff] border border-[rgba(34,178,195,0.32)]',
  default: 'bg-[rgba(255,255,255,0.09)] text-[rgba(233,240,245,0.82)] border border-[rgba(255,255,255,0.12)]',
}

const INDUSTRY_ORDER = ['Hotels', 'Banking', 'Retail', 'Utilities', 'Manufacturing', 'Restaurants', 'Tutoring']

const typeOptions = ['All', 'Email', 'SMS', 'Both']
const difficultyOptions = ['All', 'Beginner', 'Intermediate', 'Advanced']

function Badge({ children, tone }) {
  const cls = INDUSTRY_STYLES[tone] || INDUSTRY_STYLES.default
  return <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${cls}`}>{children}</span>
}

function TagPill({ label }) {
  return (
    <span className="inline-flex items-center rounded-full border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.04)] px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-[rgba(233,240,245,0.75)]">
      {label}
    </span>
  )
}

function TemplateCard({ template, onPreview, onUse }) {
  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(5,14,22,0.82)] p-6 shadow-[0_26px_48px_rgba(3,12,24,0.55)] transition hover:-translate-y-1 hover:border-[rgba(0,200,5,0.28)] hover:shadow-[0_32px_72px_rgba(0,200,5,0.25)]">
      <div className="space-y-4">
        <Badge tone={template.industry}>{template.industry}</Badge>
        <div>
          <h3 className="text-lg font-semibold text-white">{template.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[rgba(233,240,245,0.7)]">{template.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {template.tags.map((tag) => (
            <TagPill key={tag} label={tag} />
          ))}
        </div>
      </div>
      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[rgba(233,240,245,0.75)]">
          <span className="inline-flex items-center gap-1">
            <span className="inline-flex h-2 w-2 rounded-full bg-[rgba(0,200,5,0.7)]" />
            Expected open rate: <span className="font-semibold text-[var(--lp-accent)]">{template.expected_open_rate}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            Difficulty:
            <span className="rounded-full border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.05)] px-2 py-0.5 text-[11px] uppercase tracking-wide">
              {template.difficulty}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onPreview(template)}
            className="flex-1 rounded-full border border-[rgba(233,240,245,0.18)] bg-transparent px-4 py-2 text-sm font-semibold text-[rgba(233,240,245,0.85)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white"
          >
            Preview
          </button>
          <button
            onClick={() => onUse(template)}
            className="flex-1 rounded-full bg-[linear-gradient(120deg,#21f375,#00c805)] px-4 py-2 text-sm font-semibold text-[#052311] transition hover:shadow-[0_20px_38px_rgba(0,200,5,0.35)]"
          >
            Use Template →
          </button>
        </div>
      </div>
    </div>
  )
}

function TemplatePreviewModal({ template, onClose, onUse }) {
  if (!template) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(2,12,20,0.72)] backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-[26px] border border-[rgba(255,255,255,0.12)] bg-[rgba(5,14,22,0.92)] shadow-[0_40px_80px_rgba(0,0,0,0.65)]">
        <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] px-6 py-4">
          <div>
            <Badge tone={template.industry}>{template.industry}</Badge>
            <h2 className="mt-3 text-xl font-semibold text-white">{template.name}</h2>
            <p className="mt-1 text-sm text-[rgba(233,240,245,0.68)]">{template.description}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-[rgba(233,240,245,0.2)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[rgba(233,240,245,0.65)] transition hover:border-[rgba(0,200,5,0.4)] hover:text-white"
          >
            Close
          </button>
        </div>
        <div className="grid grid-cols-1 gap-6 overflow-y-auto px-6 py-6 lg:grid-cols-[2fr_1fr]">
          <div>
            <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.25)] p-4">
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[rgba(233,240,245,0.55)]">
                Email Preview
              </div>
              <div
                className="max-h-[480px] overflow-y-auto rounded-xl border border-[rgba(255,255,255,0.05)] bg-white p-4 text-black"
                dangerouslySetInnerHTML={{ __html: template.email_body }}
              />
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.28)] p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">
                SMS Preview
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[rgba(233,240,245,0.82)]">{template.sms_body}</p>
            </div>
            <div className="rounded-2xl border border-[rgba(0,200,5,0.28)] bg-[rgba(0,200,5,0.1)] p-4 text-sm text-[rgba(233,240,245,0.85)]">
              Best send time: <span className="font-semibold text-white">{template.best_send_time}</span>
            </div>
            <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.22)] p-4 text-xs text-[rgba(233,240,245,0.68)]">
              Recommended segment: <span className="font-semibold text-white">{template.recommended_segment}</span>
            </div>
            <button
              onClick={() => onUse(template)}
              className="w-full rounded-full bg-[linear-gradient(120deg,#21f375,#00c805)] px-4 py-3 text-sm font-semibold text-[#052311] transition hover:shadow-[0_20px_38px_rgba(0,200,5,0.35)]"
            >
              Use This Template
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Templates({ onUseTemplate }) {
  const [industryFilter, setIndustryFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [difficultyFilter, setDifficultyFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [previewTemplate, setPreviewTemplate] = useState(null)

  const industries = useMemo(() => {
    const set = new Set(templatesData.map((t) => t.industry))
    const ordered = INDUSTRY_ORDER.filter((item) => set.has(item))
    const extras = Array.from(set).filter((item) => !INDUSTRY_ORDER.includes(item))
    return ['All', ...ordered, ...extras]
  }, [])

  const filteredTemplates = useMemo(() => {
    const orderIndex = (industry) => {
      const idx = INDUSTRY_ORDER.indexOf(industry)
      return idx === -1 ? INDUSTRY_ORDER.length + industry.charCodeAt(0) : idx
    }

    return templatesData.filter((template) => {
      if (industryFilter !== 'All' && template.industry !== industryFilter) return false
      if (typeFilter !== 'All' && template.channel !== typeFilter) return false
      if (difficultyFilter !== 'All' && template.difficulty !== difficultyFilter) return false
      if (searchTerm.trim()) {
        const term = searchTerm.trim().toLowerCase()
        const haystack = [template.name, template.description, template.goal_text, ...(template.tags || [])]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(term)) return false
      }
      return true
    }).sort((a, b) => {
      const industryCompare = orderIndex(a.industry) - orderIndex(b.industry)
      if (industryCompare !== 0) return industryCompare
      return a.name.localeCompare(b.name)
    })
  }, [difficultyFilter, industryFilter, searchTerm, typeFilter])

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-[rgba(0,200,5,0.25)] bg-[rgba(5,14,22,0.92)] p-6 shadow-[0_32px_72px_rgba(3,12,24,0.55)]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="text-xs uppercase tracking-[0.32em] text-[rgba(233,240,245,0.58)]">
              Templates Library
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Deploy elite, industry-grade campaigns in minutes</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[rgba(233,240,245,0.68)]">
              Filter by industry, channel mix, or difficulty. Preview polished email + SMS blueprints inspired by $50K/year consultants — then apply them straight into the campaign builder.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-[rgba(233,240,245,0.2)] bg-[rgba(255,255,255,0.04)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.32em] text-[rgba(233,240,245,0.58)]">
            {templatesData.length} Templates
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(5,14,22,0.78)] p-6 shadow-[0_28px_64px_rgba(3,12,24,0.5)] lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-wrap gap-4">
          <label className="flex flex-col text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.55)]">
            Industry
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="mt-2 w-48 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.28)] px-4 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
            >
              {industries.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.55)]">
            Type
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="mt-2 w-36 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.28)] px-4 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
            >
              {typeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.55)]">
            Difficulty
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="mt-2 w-40 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.28)] px-4 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
            >
              {difficultyOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex-1">
          <label className="flex flex-col text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.55)]">
            Search
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by template name or tag"
              className="mt-2 w-full rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.28)] px-4 py-2 text-sm text-white placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredTemplates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onPreview={(tpl) => setPreviewTemplate(tpl)}
            onUse={(tpl) => {
              setPreviewTemplate(null)
              onUseTemplate?.(tpl)
            }}
          />
        ))}
        {filteredTemplates.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(5,14,22,0.7)] p-10 text-center text-sm text-[rgba(233,240,245,0.65)]">
            No templates match your filters. Try widening your search.
          </div>
        ) : null}
      </div>

      <TemplatePreviewModal
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUse={(tpl) => {
          onUseTemplate?.(tpl)
          setPreviewTemplate(null)
        }}
      />
    </div>
  )
}
