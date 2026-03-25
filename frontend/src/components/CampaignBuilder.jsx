import { useEffect, useMemo, useState } from 'react'
import { apiGet, apiPost, apiPut } from '../lib/api'
import AgentLog from './AgentLog'
import CampaignList from './CampaignList'
import RichEmailEditor from './RichEmailEditor'

export default function CampaignBuilder({ incomingTemplate, onTemplateConsumed = () => {} }) {
  const [goal, setGoal] = useState('')
  const [plan, setPlan] = useState(null)
  const [campaign, setCampaign] = useState(null)
  const [audienceCount, setAudienceCount] = useState(0)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editorDraft, setEditorDraft] = useState({ subject: '', body: '', sms: '' })
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [segmentSummary, setSegmentSummary] = useState([])
  const [channels, setChannels] = useState({ email: true, sms: true })
  const [audience, setAudience] = useState(null)
  const [contactsIndex, setContactsIndex] = useState([])
  const [audienceQuery, setAudienceQuery] = useState('')
  const [segmentOverride, setSegmentOverride] = useState('')

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false)
  const [scheduleMode, setScheduleMode] = useState('once')
  const [scheduleTimezone, setScheduleTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  )
  const [scheduleOnceDate, setScheduleOnceDate] = useState('') // YYYY-MM-DD
  const [scheduleOnceTime, setScheduleOnceTime] = useState('') // HH:MM
  const [scheduleCronExpr, setScheduleCronExpr] = useState('0 9 * * 1-5')
  const [scheduleSaving, setScheduleSaving] = useState(false)

  const [testModalOpen, setTestModalOpen] = useState(false)
  const [testEmail, setTestEmail] = useState('')
  const [testPhone, setTestPhone] = useState('')
  const [testSending, setTestSending] = useState(false)
  const [testResult, setTestResult] = useState(null)

  function _toUtcIsoFromLocalDateTimeParts(datePart, timePart) {
    if (!datePart || !timePart) return null
    const localValue = `${datePart}T${timePart}`
    const dt = new Date(localValue)
    if (Number.isNaN(dt.getTime())) return null
    return dt.toISOString()
  }

  const TIME_STEP_MINUTES = 15

  function _roundUpToNextStep(date, stepMinutes) {
    const dt = new Date(date)
    dt.setSeconds(0)
    dt.setMilliseconds(0)
    const m = dt.getMinutes()
    const rounded = Math.ceil(m / stepMinutes) * stepMinutes
    dt.setMinutes(rounded)
    return dt
  }

  function _localDateToDatePart(dt) {
    const y = dt.getFullYear()
    const m = String(dt.getMonth() + 1).padStart(2, '0')
    const d = String(dt.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }

  function _localDateToTimePart(dt) {
    const hh = String(dt.getHours()).padStart(2, '0')
    const mm = String(dt.getMinutes()).padStart(2, '0')
    return `${hh}:${mm}`
  }

  function CalendarDateTimePicker({
    valueDate,
    valueTime,
    onChangeDate,
    onChangeTime,
    timeOptions,
    isTimeDisabled,
  }) {
    const initial = useMemo(() => {
      if (valueDate) {
        const dt = new Date(`${valueDate}T00:00:00`)
        if (!Number.isNaN(dt.getTime())) return dt
      }
      const now = new Date()
      return new Date(now.getFullYear(), now.getMonth(), 1)
    }, [valueDate])

    const [monthCursor, setMonthCursor] = useState(initial)

    useEffect(() => {
      if (!valueDate) return
      const dt = new Date(`${valueDate}T00:00:00`)
      if (Number.isNaN(dt.getTime())) return
      setMonthCursor(new Date(dt.getFullYear(), dt.getMonth(), 1))
    }, [valueDate])

    const monthLabel = useMemo(() => {
      return monthCursor.toLocaleString(undefined, { month: 'long', year: 'numeric' })
    }, [monthCursor])

    const days = useMemo(() => {
      const year = monthCursor.getFullYear()
      const month = monthCursor.getMonth()
      const first = new Date(year, month, 1)
      const last = new Date(year, month + 1, 0)
      const startDow = first.getDay() // 0 Sun
      const total = last.getDate()
      const cells = []

      // leading blanks
      for (let i = 0; i < startDow; i += 1) cells.push(null)
      for (let d = 1; d <= total; d += 1) {
        cells.push(new Date(year, month, d))
      }
      // trailing to complete weeks
      while (cells.length % 7 !== 0) cells.push(null)
      return cells
    }, [monthCursor])

    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

    function isSelected(dt) {
      if (!dt || !valueDate) return false
      return _localDateToDatePart(dt) === valueDate
    }

    function isPastDay(dt) {
      if (!dt) return false
      const today = new Date()
      const a = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime()
      const b = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
      return a < b
    }

    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.55)] p-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                setMonthCursor(
                  new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1),
                )
              }
              className="rounded-lg border border-[rgba(233,240,245,0.14)] px-2 py-1 text-xs text-[rgba(233,240,245,0.75)] hover:border-[rgba(0,200,5,0.35)] hover:text-white"
            >
              Prev
            </button>
            <div className="text-sm font-semibold text-white">{monthLabel}</div>
            <button
              type="button"
              onClick={() =>
                setMonthCursor(
                  new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1),
                )
              }
              className="rounded-lg border border-[rgba(233,240,245,0.14)] px-2 py-1 text-xs text-[rgba(233,240,245,0.75)] hover:border-[rgba(0,200,5,0.35)] hover:text-white"
            >
              Next
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-[11px] text-[rgba(233,240,245,0.55)]">
            {weekday.map((d) => (
              <div key={d} className="pb-1 text-center">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((dt, idx) => {
              const disabled = !dt || isPastDay(dt)
              const selected = dt && isSelected(dt)
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (!dt) return
                    onChangeDate(_localDateToDatePart(dt))
                  }}
                  className={
                    'h-9 rounded-xl text-sm transition ' +
                    (disabled
                      ? 'cursor-not-allowed bg-[rgba(0,0,0,0.12)] text-[rgba(233,240,245,0.25)]'
                      : selected
                        ? 'border border-[rgba(0,200,5,0.45)] bg-[rgba(0,200,5,0.16)] text-white'
                        : 'bg-[rgba(0,0,0,0.18)] text-[rgba(233,240,245,0.8)] hover:bg-[rgba(0,200,5,0.10)]')
                  }
                >
                  {dt ? dt.getDate() : ''}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">
            Date + time
          </div>
          <div className="mt-2">
            <input
              type="text"
              readOnly
              value={valueDate && valueTime ? `${valueDate} ${valueTime}` : ''}
              placeholder="Select a date and time"
              className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.7)] px-4 py-2 text-sm text-white placeholder:text-[rgba(233,240,245,0.35)]"
            />
          </div>

          <div className="mt-3">
            <div className="text-[11px] text-[rgba(233,240,245,0.55)]">Time</div>
            <select
              className="mt-1 w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.7)] px-4 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
              value={valueTime}
              onChange={(e) => onChangeTime(e.target.value)}
            >
              <option value="" disabled>
                Select time
              </option>
              {timeOptions.map((t) => (
                <option key={t} value={t} disabled={valueDate ? isTimeDisabled(valueDate, t) : false}>
                  {t}
                </option>
              ))}
            </select>
            <div className="mt-2 text-[11px] text-[rgba(233,240,245,0.55)]">
              Stored as UTC on the backend; chosen in your local timezone.
            </div>
          </div>
        </div>
      </div>
    )
  }
  const timeOptions = useMemo(() => {
    const opts = []
    for (let h = 0; h < 24; h += 1) {
      for (let m = 0; m < 60; m += TIME_STEP_MINUTES) {
        const hh = String(h).padStart(2, '0')
        const mm = String(m).padStart(2, '0')
        opts.push(`${hh}:${mm}`)
      }
    }
    return opts
  }, [])

  function _isPastLocal(datePart, timePart) {
    const utcIso = _toUtcIsoFromLocalDateTimeParts(datePart, timePart)
    if (!utcIso) return false
    return new Date(utcIso).getTime() < Date.now()
  }

  const canPreview = goal.trim().length > 10

  function buildAgentGoal(rawGoal, template) {
    const trimmed = (rawGoal ?? '').trim()
    if (!template) return trimmed
    const scaffold = [
      trimmed || template.goal_text || '',
      '',
      'Use the following template blueprint as the starting point. Personalize it for Agentic Marketing Campaigner, keep placeholders in [BRACKETS], and elevate tone for the specified industry.',
      `Industry: ${template.industry}`,
      `Template name: ${template.name}`,
      `Category: ${template.category}`,
      `Goal text: ${template.goal_text}`,
      `Recommended segment: ${template.recommended_segment}`,
      `Best send time: ${template.best_send_time}`,
      `Difficulty: ${template.difficulty}`,
      `Expected open rate: ${template.expected_open_rate}`,
      `Suggested subject: ${template.email_subject}`,
      'Suggested email body HTML:',
      template.email_body,
      '',
      'Suggested SMS:',
      template.sms_body,
    ]
    return scaffold.join('\n')
  }

  async function generatePreview() {
    setLoading(true)
    try {
      setError(null)
      const preparedGoal = buildAgentGoal(goal, selectedTemplate)
      const data = await apiPost('/api/agent/plan-campaign', { goal: preparedGoal })
      setPlan(data)
      setSegmentOverride(data?.segment || '')
      setAudienceCount(data.audience_count)
      setSegmentSummary(data.segment_breakdown || [])
      setEditing(false)
      setCampaign(null)
      setEditorDraft({
        subject: data.subject_line,
        body: data.email_body,
        sms: data.sms_body,
      })
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!incomingTemplate?.template) return
    const template = incomingTemplate.template
    setSelectedTemplate(template)
    setGoal(template.goal_text || '')
    setPlan(null)
    setCampaign(null)
    setEditing(false)
    setError(null)
    setAudienceCount(0)
    setSegmentSummary([])
    setEditorDraft({
      subject: template.email_subject || '',
      body: template.email_body || '',
      sms: template.sms_body || '',
    })
    onTemplateConsumed()
  }, [incomingTemplate, onTemplateConsumed])

  async function approveSchedule() {
    if (!plan) return
    // Open modal to let user set/edit schedule instead of using defaults.
    // We'll still create the campaign on save.
    setScheduleMode('once')
    setScheduleTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
    const next = _roundUpToNextStep(new Date(Date.now() + 2 * 60 * 1000), TIME_STEP_MINUTES)
    setScheduleOnceDate(_localDateToDatePart(next))
    setScheduleOnceTime(_localDateToTimePart(next))
    setScheduleCronExpr('0 9 * * 1-5')
    setScheduleModalOpen(true)
  }

  async function saveScheduleFromModal() {
    if (!plan && !campaign) return
    setScheduleSaving(true)
    try {
      setError(null)

      if (!campaign) {
        // Create scheduled campaign.
        const payload = {
          goal,
          segment: (segmentOverride || plan?.segment || '').trim() || undefined,
          action: 'schedule',
          plan_preview: {
            ...(plan || {}),
            subject_line: editorDraft.subject,
            email_body: editorDraft.body,
            sms_body: editorDraft.sms,
          },
        }

        if (scheduleMode === 'once') {
          const utcIso = _toUtcIsoFromLocalDateTimeParts(scheduleOnceDate, scheduleOnceTime)
          if (!utcIso) {
            throw new Error('Please pick a valid date/time for the one-time schedule.')
          }
          if (_isPastLocal(scheduleOnceDate, scheduleOnceTime)) {
            throw new Error('Schedule time must be in the future.')
          }
          payload.plan_preview = payload.plan_preview
          payload.scheduled_at = utcIso
        }

        const created = await apiPost('/api/campaigns', payload)
        let updated = created
        // Apply schedule config via update (backend supports these fields now).
        if (scheduleMode === 'once') {
          const utcIso = _toUtcIsoFromLocalDateTimeParts(scheduleOnceDate, scheduleOnceTime)
          if (_isPastLocal(scheduleOnceDate, scheduleOnceTime)) {
            throw new Error('Schedule time must be in the future.')
          }
          updated = await apiPut(`/api/campaigns/${created.id}`, {
            status: 'Scheduled',
            schedule_mode: 'once',
            timezone: scheduleTimezone,
            scheduled_at: utcIso,
            cron_expr: null,
            next_run_at: null,
          })
        } else {
          updated = await apiPut(`/api/campaigns/${created.id}`, {
            status: 'Scheduled',
            schedule_mode: 'cron',
            timezone: scheduleTimezone,
            cron_expr: scheduleCronExpr,
            scheduled_at: null,
            next_run_at: null,
          })
        }

        setCampaign(updated)
        setEditing(false)
        setPlan(null)
        setSegmentSummary([])
      } else {
        // Update existing campaign schedule.
        if (scheduleMode === 'once') {
          const utcIso = _toUtcIsoFromLocalDateTimeParts(scheduleOnceDate, scheduleOnceTime)
          if (!utcIso) {
            throw new Error('Please pick a valid date/time for the one-time schedule.')
          }
          if (_isPastLocal(scheduleOnceDate, scheduleOnceTime)) {
            throw new Error('Schedule time must be in the future.')
          }
          const updated = await apiPut(`/api/campaigns/${campaign.id}`, {
            status: 'Scheduled',
            schedule_mode: 'once',
            timezone: scheduleTimezone,
            scheduled_at: utcIso,
            cron_expr: null,
            next_run_at: null,
          })
          setCampaign(updated)
        } else {
          const updated = await apiPut(`/api/campaigns/${campaign.id}`, {
            status: 'Scheduled',
            schedule_mode: 'cron',
            timezone: scheduleTimezone,
            cron_expr: scheduleCronExpr,
            scheduled_at: null,
            next_run_at: null,
          })
          setCampaign(updated)
        }
      }

      setScheduleModalOpen(false)
    } catch (e) {
      setError(String(e?.message || e))
    } finally {
      setScheduleSaving(false)
    }
  }

  async function saveDraft(draft) {
    setLoading(true)
    try {
      setError(null)
      if (campaign) {
        const updated = await apiPut(`/api/campaigns/${campaign.id}`, {
          status: 'Draft',
          scheduled_at: null,
          email_subject: draft?.subject ?? campaign.email_subject,
          email_body: draft?.body ?? campaign.email_body,
          sms_body: draft?.sms ?? campaign.sms_body,
        })
        setCampaign(updated)
      } else if (plan) {
        const created = await apiPost('/api/campaigns', {
          goal,
          action: 'draft',
          plan_preview: {
            ...plan,
            subject_line: draft?.subject ?? plan.subject_line,
            email_body: draft?.body ?? plan.email_body,
            sms_body: draft?.sms ?? plan.sms_body,
          },
        })
        setCampaign(created)
        setPlan(null)
        setSegmentSummary([])
      }
      setEditing(false)
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  async function regenerate() {
    if (!campaign) return
    setLoading(true)
    try {
      setError(null)
      const updated = await apiPost(`/api/campaigns/${campaign.id}/regenerate`, {})
      setCampaign(updated)
      setEditing(false)
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  async function sendNow() {
    if (!campaign) return
    setLoading(true)
    try {
      setError(null)
      const qs = new URLSearchParams({
        send_email: channels.email ? 'true' : 'false',
        send_sms: channels.sms ? 'true' : 'false',
      }).toString()
      await apiPost(`/api/campaigns/${campaign.id}/send?${qs}`, {})
      const refreshed = await apiGet(`/api/campaigns/${campaign.id}`)
      setCampaign(refreshed)
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  async function saveEdits(draft) {
    if (!draft) return
    if (campaign) {
      setLoading(true)
      try {
        setError(null)
        const updated = await apiPut(`/api/campaigns/${campaign.id}`, {
          name: campaign.name,
          goal: campaign.goal,
          segment: campaign.segment,
          email_subject: draft.subject,
          email_body: draft.body,
          sms_body: draft.sms,
        })
        setCampaign(updated)
        setEditing(false)
      } catch (e) {
        setError(String(e))
      } finally {
        setLoading(false)
      }
    } else if (plan) {
      setPlan((prev) =>
        prev
          ? {
              ...prev,
              subject_line: draft.subject,
              email_body: draft.body,
              sms_body: draft.sms,
            }
          : prev,
      )
      setEditing(false)
    }
  }

  const preview = useMemo(() => {
    if (campaign) return campaign
    if (plan)
      return {
        name: 'Draft (preview)',
        segment: (segmentOverride || plan.segment),
        email_subject: plan.subject_line,
        email_body: plan.email_body,
        sms_body: plan.sms_body,
        goal,
        status: 'Draft',
      }
    if (selectedTemplate)
      return {
        name: `${selectedTemplate.name} • Template Blueprint`,
        segment: selectedTemplate.recommended_segment || 'Template',
        email_subject: selectedTemplate.email_subject,
        email_body: selectedTemplate.email_body,
        sms_body: selectedTemplate.sms_body,
        goal: selectedTemplate.goal_text,
        status: 'Template Blueprint',
        template_meta: {
          best_send_time: selectedTemplate.best_send_time,
          expected_open_rate: selectedTemplate.expected_open_rate,
          difficulty: selectedTemplate.difficulty,
        },
      }
    return null
  }, [campaign, plan, goal, selectedTemplate])

  const availableSegments = useMemo(() => {
    const fromPlan = (plan?.segment_breakdown || []).map((s) => s?.name).filter(Boolean)
    const fromAudience = (segmentSummary || []).map((s) => s?.name).filter(Boolean)
    const all = [...new Set([...(fromPlan || []), ...(fromAudience || []), plan?.segment, campaign?.segment].filter(Boolean))]
    return all
  }, [plan, campaign, segmentSummary])

  useEffect(() => {
    if (!scheduleModalOpen) return
    if (!campaign) return
    const mode = campaign.schedule_mode || (campaign.cron_expr ? 'cron' : 'once')
    setScheduleMode(mode)
    setScheduleTimezone(campaign.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
    setScheduleCronExpr(campaign.cron_expr || '0 9 * * 1-5')
    if (campaign.scheduled_at) {
      try {
        const dt = new Date(campaign.scheduled_at)
        const pad = (n) => String(n).padStart(2, '0')
        setScheduleOnceDate(
          `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`,
        )
        setScheduleOnceTime(`${pad(dt.getHours())}:${pad(dt.getMinutes())}`)
      } catch {
        // ignore
      }
    }
  }, [scheduleModalOpen, campaign])

  function startEditing() {
    if (!preview) return
    setEditorDraft(
      campaign
        ? {
            subject: campaign.email_subject,
            body: campaign.email_body,
            sms: campaign.sms_body,
          }
        : {
            subject: plan.subject_line,
            body: plan.email_body,
            sms: plan.sms_body,
          },
    )
    setEditing(true)
  }

  useEffect(() => {
    const src = campaign
      ? {
            subject: campaign.email_subject,
            body: campaign.email_body,
            sms: campaign.sms_body,
          }
      : plan
        ? {
            subject: plan.subject_line,
            body: plan.email_body,
            sms: plan.sms_body,
          }
        : { subject: '', body: '', sms: '' }
    setEditorDraft(src)
  }, [campaign, plan])

  useEffect(() => {
    if (campaign?.segment) {
      setSegmentOverride(campaign.segment)
    }
  }, [campaign?.segment])

  useEffect(() => {
    if (plan) {
      setSegmentSummary(plan.segment_breakdown || [])
    }
  }, [plan])

  useEffect(() => {
    let alive = true
    async function loadContacts() {
      try {
        const data = await apiGet('/api/contacts')
        if (!alive) return
        setContactsIndex(Array.isArray(data) ? data : [])
      } catch {
        // ignore
      }
    }
    loadContacts()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!campaign?.id) {
      setAudience(null)
      return
    }
    let alive = true
    async function loadAudience() {
      try {
        const data = await apiGet(`/api/campaigns/${campaign.id}/audience`)
        if (!alive) return
        setAudience(data)
      } catch {
        // ignore
      }
    }
    loadAudience()
    return () => {
      alive = false
    }
  }, [campaign?.id])

  const ScheduleModal = () => {
    if (!scheduleModalOpen) return null
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.65)] px-4">
        <div className="w-full max-w-2xl rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.92)] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.55)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.28em] text-[rgba(233,240,245,0.55)]">Schedule</div>
              <div className="mt-2 text-lg font-semibold text-white">Set send schedule (Email + SMS)</div>
              <div className="mt-1 text-xs text-[rgba(233,240,245,0.55)]">
                One-time sends use an exact date/time. Recurring uses a 5-field cron expression. (Persist-only for now.)
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScheduleModalOpen(false)}
              className="rounded-full border border-[rgba(233,240,245,0.18)] px-3 py-1 text-xs font-semibold text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">Mode</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {[
                  { key: 'once', label: 'One-time' },
                  { key: 'cron', label: 'Recurring (cron)' },
                ].map((opt) => {
                  const active = scheduleMode === opt.key
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setScheduleMode(opt.key)}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-[rgba(0,200,5,0.45)] bg-[rgba(0,200,5,0.16)] text-white'
                          : 'border-[rgba(233,240,245,0.18)] text-[rgba(233,240,245,0.7)] hover:border-[rgba(0,200,5,0.35)] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">Timezone</div>
              <input
                className="mt-2 w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.7)] px-4 py-2 text-sm text-white placeholder:text-[rgba(233,240,245,0.35)] focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
                value={scheduleTimezone}
                onChange={(e) => setScheduleTimezone(e.target.value)}
                placeholder="America/Los_Angeles"
              />
              <div className="mt-1 text-[11px] text-[rgba(233,240,245,0.55)]">Use an IANA name (e.g. America/Los_Angeles). Stored for display.</div>
            </div>
          </div>

          {scheduleMode === 'once' ? (
            <div className="mt-4">
              <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">Send at</div>
              <div className="mt-2">
                <CalendarDateTimePicker
                  valueDate={scheduleOnceDate}
                  valueTime={scheduleOnceTime}
                  onChangeDate={setScheduleOnceDate}
                  onChangeTime={setScheduleOnceTime}
                  timeOptions={timeOptions}
                  isTimeDisabled={(d, t) => _isPastLocal(d, t)}
                />
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">Cron expression</div>
              <input
                className="mt-2 w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.7)] px-4 py-2 font-mono text-sm text-white placeholder:text-[rgba(233,240,245,0.35)] focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
                value={scheduleCronExpr}
                onChange={(e) => setScheduleCronExpr(e.target.value)}
                placeholder="0 9 * * 1-5"
              />
              <div className="mt-1 text-[11px] text-[rgba(233,240,245,0.55)]">5 fields: minute hour day-of-month month day-of-week</div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setScheduleModalOpen(false)}
              className="rounded-full border border-[rgba(233,240,245,0.18)] px-4 py-2 text-sm text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={scheduleSaving}
              onClick={() => saveScheduleFromModal()}
              className="pill-button bg-[linear-gradient(120deg,#21f375,#00c805)] px-5 py-2 text-sm disabled:opacity-40"
            >
              {scheduleSaving ? 'Saving…' : 'Save schedule'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const TestSendModal = () => {
    if (!testModalOpen) return null
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.65)] px-4"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            setTestModalOpen(false)
            setTestResult(null)
          }
        }}
        onKeyDown={(e) => {
          // Prevent any parent-level key handlers from stealing focus
          e.stopPropagation()
        }}
      >
        <div
          className="w-full max-w-xl rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.92)] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.55)]"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.28em] text-[rgba(233,240,245,0.55)]">Test send</div>
              <div className="mt-2 text-lg font-semibold text-white">Send test Email/SMS</div>
              <div className="mt-2 rounded-2xl border border-[rgba(255,215,0,0.25)] bg-[rgba(255,215,0,0.10)] px-4 py-3 text-xs text-[rgba(233,240,245,0.8)]">
                <span className="font-semibold text-white">TEST ONLY:</span> sends to a single recipient. Does not change campaign status or sent_at.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setTestModalOpen(false)
                setTestResult(null)
              }}
              className="rounded-full border border-[rgba(233,240,245,0.18)] px-3 py-1 text-xs font-semibold text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">Test email recipient</div>
              <input
                type="text"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                spellCheck={false}
                inputMode="email"
                onKeyDown={(e) => e.stopPropagation()}
                className="mt-2 w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.7)] px-4 py-2 text-sm text-white placeholder:text-[rgba(233,240,245,0.35)] focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
              />
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">Test SMS recipient</div>
              <input
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="+14155550123"
                onKeyDown={(e) => e.stopPropagation()}
                className="mt-2 w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.7)] px-4 py-2 text-sm text-white placeholder:text-[rgba(233,240,245,0.35)] focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
              />
            </div>
          </div>

          {testResult ? (
            <div className="mt-4 rounded-2xl border border-[rgba(255,255,255,0.10)] bg-[rgba(12,24,38,0.6)] px-4 py-3 text-xs text-[rgba(233,240,245,0.75)] whitespace-pre-wrap">
              {testResult}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              disabled={testSending}
              onClick={async () => {
                if (!campaign?.id) return
                setTestSending(true)
                setTestResult(null)
                try {
                  const res = await apiPost(`/api/campaigns/${campaign.id}/send-test-email`, {
                    email: testEmail,
                  })
                  setTestResult(`Email test sent.\n${JSON.stringify(res)}`)
                } catch (e) {
                  setTestResult(`Email test failed: ${String(e?.message || e)}`)
                } finally {
                  setTestSending(false)
                }
              }}
              className="rounded-full border border-[rgba(101,240,255,0.35)] bg-[rgba(101,240,255,0.12)] px-4 py-2 text-sm text-white transition hover:bg-[rgba(101,240,255,0.16)] disabled:opacity-40"
            >
              {testSending ? 'Sending…' : 'Send test email'}
            </button>
            <button
              type="button"
              disabled={testSending}
              onClick={async () => {
                if (!campaign?.id) return
                setTestSending(true)
                setTestResult(null)
                try {
                  const res = await apiPost(`/api/campaigns/${campaign.id}/send-test-sms`, {
                    phone: testPhone,
                  })
                  setTestResult(`SMS test sent.\n${JSON.stringify(res)}`)
                } catch (e) {
                  setTestResult(`SMS test failed: ${String(e?.message || e)}`)
                } finally {
                  setTestSending(false)
                }
              }}
              className="rounded-full border border-[rgba(0,200,5,0.35)] bg-[rgba(0,200,5,0.12)] px-4 py-2 text-sm text-white transition hover:bg-[rgba(0,200,5,0.16)] disabled:opacity-40"
            >
              {testSending ? 'Sending…' : 'Send test SMS'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  async function audienceInclude(contactId) {
    if (!campaign?.id) return
    const updated = await apiPost(`/api/campaigns/${campaign.id}/audience/include`, { contact_id: contactId })
    setAudience(updated)
  }

  async function audienceExclude(contactId) {
    if (!campaign?.id) return
    const updated = await apiPost(`/api/campaigns/${campaign.id}/audience/exclude`, { contact_id: contactId })
    setAudience(updated)
  }

  async function audienceClear() {
    if (!campaign?.id) return
    const updated = await apiPost(`/api/campaigns/${campaign.id}/audience/clear`, {})
    setAudience(updated)
  }

  const audienceMatches = useMemo(() => {
    const q = (audienceQuery || '').trim().toLowerCase()
    if (!q) return []
    const currentIds = new Set((audience?.audience || []).map((c) => c.id))
    return contactsIndex
      .filter((c) => {
        const hay = `${c.name || ''} ${c.email || ''} ${c.phone || ''}`.toLowerCase()
        return hay.includes(q)
      })
      .slice(0, 8)
      .map((c) => ({ ...c, inAudience: currentIds.has(c.id) }))
  }, [audienceQuery, contactsIndex, audience])

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <ScheduleModal />
      <TestSendModal />
      <div className="space-y-6">
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-[rgba(233,240,245,0.55)]">Strategy Console</div>
              <div className="mt-2 text-xl font-semibold text-white">New Campaign Blueprint</div>
            </div>
              <div className="rounded-full border border-[rgba(255,255,255,0.08)] px-3 py-1 text-[11px] text-[rgba(233,240,245,0.65)]">
                Agent v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'}
              </div>
          </div>
          <div className="mt-3 text-sm text-[rgba(233,240,245,0.68)]">Describe your campaign goal in plain English.</div>
          <textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="mt-4 h-32 w-full rounded-2xl border border-[rgba(0,200,5,0.15)] bg-[rgba(12,24,38,0.9)] px-4 py-3 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
            placeholder="e.g. Re-engage SaaS customers who haven't opened emails in 30 days with a discount offer"
          />
          <div className="mt-4 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.55)] px-4 py-3">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">Send via</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {[
                { key: 'email', label: 'Email' },
                { key: 'sms', label: 'SMS' },
              ].map((it) => {
                const enabled = channels[it.key]
                return (
                  <button
                    key={it.key}
                    type="button"
                    onClick={() => setChannels((prev) => ({ ...prev, [it.key]: !prev[it.key] }))}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      enabled
                        ? 'border-[rgba(0,200,5,0.45)] bg-[rgba(0,200,5,0.16)] text-white'
                        : 'border-[rgba(233,240,245,0.18)] text-[rgba(233,240,245,0.7)] hover:border-[rgba(0,200,5,0.35)] hover:text-white'
                    }`}
                  >
                    {enabled ? '✅' : '⬜'} {it.label}
                  </button>
                )
              })}
            </div>
            {channels.sms ? (
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">SMS Preview</div>
                  {(() => {
                    const text = (editing ? editorDraft.sms : preview?.sms_body) || ''
                    const count = text.length
                    const tone = count > 160 ? 'text-[#ff6b7d]' : count >= 155 ? 'text-[#f6c177]' : 'text-[var(--lp-accent)]'
                    const label = count > 160 ? '❌' : '✅'
                    return (
                      <div className={`text-xs font-semibold ${tone}`}>
                        {count}/160 chars {label}
                        {count > 160 ? <span className="ml-2 text-[11px] font-medium text-[#ff6b7d]">(splits into 2 SMS)</span> : null}
                        {count >= 155 && count <= 160 ? (
                          <span className="ml-2 text-[11px] font-medium text-[#f6c177]">(near limit)</span>
                        ) : null}
                      </div>
                    )
                  })()}
                </div>
                <div className="mt-2 rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(12,24,38,0.6)] p-4 text-sm text-[rgba(233,240,245,0.86)] whitespace-pre-wrap">
                  {((editing ? editorDraft.sms : preview?.sms_body) || '').trim() || '—'}
                </div>
              </div>
            ) : null}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              disabled={!canPreview || loading}
              onClick={() => generatePreview()}
              className="pill-button px-4 py-2 text-sm disabled:opacity-40"
            >
              {loading ? 'Working…' : 'Generate Preview'}
            </button>
            <button
              disabled={!plan || loading}
              onClick={() => approveSchedule()}
              className="rounded-full border border-[rgba(233,240,245,0.18)] px-4 py-2 text-sm text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white disabled:opacity-40"
            >
              Approve &amp; Schedule
            </button>
            <button
              disabled={!campaign || loading}
              onClick={() => {
                setScheduleModalOpen(true)
              }}
              className="rounded-full border border-[rgba(233,240,245,0.18)] px-4 py-2 text-sm text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white disabled:opacity-40"
            >
              Edit Schedule
            </button>
            <button
              disabled={!campaign || campaign?.status === 'Sent' || loading}
              onClick={() => sendNow()}
              className="rounded-full border border-[rgba(233,240,245,0.18)] px-4 py-2 text-sm text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white disabled:opacity-40"
            >
              Send Now (Mock)
            </button>
            <button
              disabled={!campaign || loading}
              onClick={() => {
                setTestResult(null)
                setTestModalOpen(true)
              }}
              className="rounded-full border border-[rgba(255,255,255,0.18)] px-4 py-2 text-sm text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(255,215,0,0.45)] hover:text-white disabled:opacity-40"
            >
              Send test…
            </button>
            {preview ? (
              <button
                onClick={() => {
                  if (editing) {
                    setEditing(false)
                  } else {
                    startEditing()
                  }
                }}
                className="rounded-full border border-[rgba(233,240,245,0.18)] px-4 py-2 text-sm text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white"
              >
                {editing ? 'Stop Editing' : 'Edit'}
              </button>
            ) : null}
            {editing ? (
              <button
                disabled={loading}
                onClick={() => saveEdits(editorDraft)}
                className="pill-button bg-[linear-gradient(120deg,#21f375,#00c805)] px-4 py-2 text-sm disabled:opacity-40"
              >
                Save
              </button>
            ) : null}
          </div>
          {selectedTemplate && !plan && !campaign ? (
            <div className="mt-3 rounded-2xl border border-[rgba(0,200,5,0.25)] bg-[rgba(0,200,5,0.12)] px-4 py-3 text-xs text-[rgba(233,240,245,0.8)]">
              Template <span className="font-semibold text-white">{selectedTemplate.name}</span> loaded from the library. Update the goal if needed, then choose <strong>Generate Preview</strong> to personalize it with the agent.
            </div>
          ) : null}
          <div className="mt-2">
            <button
              type="button"
              disabled={(!plan && !campaign) || loading}
              onClick={() => saveDraft(editorDraft)}
              className="text-xs font-semibold text-[rgba(233,240,245,0.55)] underline-offset-4 hover:underline disabled:opacity-40"
            >
              Save as Draft
            </button>
            <button
              disabled={!campaign || loading}
              onClick={() => regenerate()}
              className="ml-4 text-xs font-semibold text-[rgba(233,240,245,0.55)] underline-offset-4 hover:underline disabled:opacity-40"
            >
              Regenerate Plan
            </button>
          </div>
          {error ? <div className="mt-3 text-xs text-[#ff6b7d]">{error}</div> : null}
          {plan ? (
            <div className="mt-4 flex items-center gap-2 text-xs text-[rgba(233,240,245,0.6)]">
              <span className="inline-flex h-6 items-center justify-center rounded-full border border-[rgba(0,200,5,0.3)] bg-[rgba(0,200,5,0.12)] px-3 text-[0.7rem] font-medium text-[var(--lp-accent)]">
                Segment match
              </span>
              Audience count (segment match): {audienceCount}
            </div>
          ) : null}

          {(plan || campaign) && availableSegments.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.55)] px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">Segment</div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <select
                  className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.7)] px-3 py-2 text-sm text-white focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
                  value={(campaign?.segment || segmentOverride || plan?.segment || '').trim()}
                  onChange={async (e) => {
                    const next = e.target.value
                    setSegmentOverride(next)
                    if (campaign?.id) {
                      try {
                        const updated = await apiPut(`/api/campaigns/${campaign.id}`, { segment: next })
                        setCampaign(updated)
                        const aud = await apiGet(`/api/campaigns/${campaign.id}/audience`)
                        setAudience(aud)
                      } catch (err) {
                        setError(String(err))
                      }
                    }
                  }}
                >
                  {availableSegments.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <div className="text-[11px] text-[rgba(233,240,245,0.55)]">
                  Overrides the agent-picked segment (targeting) for Email + SMS.
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {preview ? (
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.28em] text-[rgba(233,240,245,0.55)]">Preview</div>
                <div className="mt-2 text-lg font-semibold text-white">{preview.name}</div>
                <div className="mt-1 text-xs text-[rgba(233,240,245,0.55)]">Status: {preview.status}</div>
                <div className="mt-2 text-xs text-[rgba(233,240,245,0.6)]">
                  {(() => {
                    const mode = preview?.schedule_mode || (preview?.cron_expr ? 'cron' : 'once')
                    const tz = preview?.timezone || 'UTC'
                    if (mode === 'cron') {
                      return (
                        <span>
                          Cron: <span className="font-mono font-semibold text-white">{preview?.cron_expr || '—'}</span>
                          <span className="mx-2 text-[rgba(233,240,245,0.35)]">•</span>
                          Timezone: <span className="font-semibold text-white">{tz}</span>
                        </span>
                      )
                    }
                    const scheduledWhen = preview?.scheduled_at
                      ? new Date(preview.scheduled_at).toLocaleString()
                      : '—'
                    const sentWhen = preview?.sent_at ? new Date(preview.sent_at).toLocaleString() : null
                    return (
                      <span>
                        {sentWhen ? (
                          <>
                            Sent at: <span className="font-semibold text-white">{sentWhen}</span>
                          </>
                        ) : (
                          <>
                            Scheduled for: <span className="font-semibold text-white">{scheduledWhen}</span>
                          </>
                        )}
                        <span className="mx-2 text-[rgba(233,240,245,0.35)]">•</span>
                        Timezone: <span className="font-semibold text-white">{tz}</span>
                      </span>
                    )
                  })()}
                </div>
              </div>
              <div className="rounded-full border border-[rgba(0,200,5,0.25)] bg-[rgba(0,200,5,0.12)] px-3 py-1 text-xs font-medium text-[var(--lp-accent)]">
                Segment · {preview.segment}
              </div>
            </div>
            {preview?.template_meta ? (
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[rgba(233,240,245,0.6)]">
                <span>Best send time: <span className="font-semibold text-white">{preview.template_meta.best_send_time}</span></span>
                <span>Expected open rate: <span className="font-semibold text-white">{preview.template_meta.expected_open_rate}</span></span>
                <span>Difficulty: <span className="font-semibold text-white">{preview.template_meta.difficulty}</span></span>
                <span className="text-[rgba(233,240,245,0.5)]">Click Generate Preview to personalize this template.</span>
              </div>
            ) : null}

            {segmentSummary.length > 0 ? (
              <div className="mt-5 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.55)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">
                    Segment Insights
                  </div>
                  <div className="text-[11px] text-[rgba(233,240,245,0.55)]">Behavior-based cohorts</div>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {segmentSummary.map((seg) => {
                    const isSelected = preview?.segment === seg.name
                    const contactCount = Number(seg.contact_count ?? 0)
                    const engagementPercent = Math.round(Number(seg.avg_engagement ?? 0) * 100)
                    return (
                      <div
                        key={seg.name}
                        className={`rounded-xl border px-4 py-3 text-sm transition ${
                          isSelected
                            ? 'border-[rgba(0,200,5,0.5)] bg-[rgba(0,200,5,0.12)] shadow-[0_14px_34px_rgba(0,200,5,0.18)]'
                            : 'border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.6)]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[rgba(233,240,245,0.6)]">
                          <span>{seg.name}</span>
                          {isSelected ? (
                            <span className="font-semibold text-[var(--lp-accent)]">Selected</span>
                          ) : null}
                        </div>
                        <div className="mt-2 text-base font-semibold text-white">
                          {contactCount.toLocaleString()} contacts
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-[rgba(233,240,245,0.68)]">
                          <span>
                            Avg engagement:{' '}
                            <span className="font-semibold text-white">{engagementPercent}%</span>
                          </span>
                          <span>
                            Send window:{' '}
                            <span className="font-semibold text-white">{seg.recommended_send_time}</span>
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : null}

            <div className="mt-4 space-y-3">
              <div>
                <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">Subject</div>
                {editing ? (
                  <>
                    <input
                      className="mt-2 w-full rounded-xl border border-[rgba(0,200,5,0.15)] bg-[rgba(16,30,48,0.7)] px-4 py-2 text-sm text-white placeholder:text-[rgba(233,240,245,0.35)] focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
                      value={editorDraft.subject}
                      onChange={(e) => setEditorDraft((prev) => ({ ...(prev || {}), subject: e.target.value }))}
                    />
                    {!campaign ? (
                      <div className="mt-1 text-[11px] text-[rgba(233,240,245,0.55)]">
                        (This update will stay in the preview until you approve or save as draft.)
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div className="mt-2 rounded-xl border border-[rgba(255,255,255,0.05)] bg-[rgba(12,24,38,0.6)] px-4 py-3 text-sm text-[rgba(233,240,245,0.9)]">
                    {preview.email_subject}
                  </div>
                )}
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">Email Body</div>
                {editing ? (
                  <div className="mt-2">
                    <RichEmailEditor
                      valueHtml={editorDraft.body}
                      onChangeHtml={(html) => setEditorDraft((prev) => ({ ...(prev || {}), body: html }))}
                    />
                    {!campaign ? (
                      <div className="mt-1 text-[11px] text-[rgba(233,240,245,0.55)]">
                        Changes live in preview until you approve or save.
                      </div>
                    ) : null}
                    <div className="mt-3 text-xs text-[rgba(233,240,245,0.55)]">
                      Preview:
                    </div>
                    <div
                      className="prose prose-invert mt-1 max-w-none rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(12,24,38,0.4)] p-4"
                      dangerouslySetInnerHTML={{ __html: editorDraft.body || '' }}
                    />
                  </div>
                ) : (
                  <div
                    className="prose prose-invert mt-2 max-w-none rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(12,24,38,0.4)] p-4 text-sm"
                    dangerouslySetInnerHTML={{ __html: preview.email_body }}
                  />
                )}
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-[0.22em] text-[rgba(233,240,245,0.5)]">SMS (&lt;=160)</div>
                {editing ? (
                  <textarea
                    className="mt-2 h-28 w-full rounded-xl border border-[rgba(0,200,5,0.15)] bg-[rgba(16,30,48,0.7)] px-4 py-3 text-sm text-white focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
                    value={editorDraft.sms}
                    onChange={(e) => setEditorDraft((prev) => ({ ...(prev || {}), sms: e.target.value }))}
                  />
                ) : (
                  <div className="mt-2 rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(12,24,38,0.6)] p-4 text-sm text-[rgba(233,240,245,0.86)]">
                    {preview.sms_body}
                  </div>
                )}
              </div>
            </div>

            {campaign ? (
              <div className="mt-6 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.55)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">
                      Audience Override
                    </div>
                    <div className="mt-1 text-xs text-[rgba(233,240,245,0.65)]">
                      Default is segment <span className="font-semibold text-white">{campaign.segment}</span>. You can include/exclude specific contacts for this campaign only.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => audienceClear()}
                    className="rounded-full border border-[rgba(233,240,245,0.18)] px-3 py-2 text-xs font-semibold text-[rgba(233,240,245,0.75)] hover:border-[rgba(0,200,5,0.35)] hover:text-white"
                  >
                    Clear overrides
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
                  <div className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.6)] px-4 py-3">
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[rgba(233,240,245,0.6)]">Segment</div>
                    <div className="mt-1 text-lg font-semibold text-white">{audience?.summary?.segment_count ?? '—'}</div>
                  </div>
                  <div className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.6)] px-4 py-3">
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[rgba(233,240,245,0.6)]">Included</div>
                    <div className="mt-1 text-lg font-semibold text-white">{audience?.summary?.included_count ?? '—'}</div>
                  </div>
                  <div className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.6)] px-4 py-3">
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[rgba(233,240,245,0.6)]">Excluded</div>
                    <div className="mt-1 text-lg font-semibold text-white">{audience?.summary?.excluded_count ?? '—'}</div>
                  </div>
                  <div className="rounded-xl border border-[rgba(0,200,5,0.25)] bg-[rgba(0,200,5,0.12)] px-4 py-3">
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[rgba(233,240,245,0.7)]">Final</div>
                    <div className="mt-1 text-lg font-semibold text-[var(--lp-accent)]">{audience?.summary?.final_count ?? '—'}</div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[rgba(233,240,245,0.58)]">Add / remove contacts</div>
                  <input
                    value={audienceQuery}
                    onChange={(e) => setAudienceQuery(e.target.value)}
                    placeholder="Search contacts by name, email, or phone"
                    className="mt-2 w-full rounded-xl border border-[rgba(0,200,5,0.15)] bg-[rgba(16,30,48,0.7)] px-4 py-2 text-sm text-white placeholder:text-[rgba(233,240,245,0.35)] focus:border-[rgba(0,200,5,0.35)] focus:outline-none"
                  />
                  {audienceMatches.length > 0 ? (
                    <div className="mt-2 space-y-2">
                      {audienceMatches.map((c) => (
                        <div
                          key={c.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(12,24,38,0.6)] px-4 py-3"
                        >
                          <div>
                            <div className="text-sm font-semibold text-white">{c.name}</div>
                            <div className="mt-1 text-[11px] text-[rgba(233,240,245,0.65)]">
                              {c.email} {c.phone ? `· ${c.phone}` : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => audienceInclude(c.id)}
                              className="rounded-full border border-[rgba(0,200,5,0.35)] bg-[rgba(0,200,5,0.12)] px-3 py-2 text-xs font-semibold text-[var(--lp-accent)]"
                            >
                              Include
                            </button>
                            <button
                              type="button"
                              onClick={() => audienceExclude(c.id)}
                              className="rounded-full border border-[rgba(255,107,125,0.35)] bg-[rgba(255,107,125,0.12)] px-3 py-2 text-xs font-semibold text-[#ff6b7d]"
                            >
                              Exclude
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <CampaignList
          onSelect={(c) => {
            setCampaign(c)
            setPlan(null)
            setGoal(c.goal)
            setEditing(false)
            setSelectedTemplate(null)
          }}
        />
      </div>

      <div className="space-y-6">
        <AgentLog />
        <div className="subtle-card p-5 text-xs text-[rgba(233,240,245,0.7)]">
                <div className="text-sm font-semibold text-[rgba(233,240,245,0.92)]">Notes</div>
          <div className="mt-2 leading-relaxed">No real email/SMS sending. “Send Now” generates mock analytics.</div>
        </div>
      </div>
    </div>
  )
}
