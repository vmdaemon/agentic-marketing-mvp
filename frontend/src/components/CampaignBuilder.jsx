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

  const canPreview = goal.trim().length > 10

  function buildAgentGoal(rawGoal, template) {
    const trimmed = (rawGoal ?? '').trim()
    if (!template) return trimmed
    const scaffold = [
      trimmed || template.goal_text || '',
      '',
      'Use the following template blueprint as the starting point. Personalize it for LaunchPad Marketing, keep placeholders in [BRACKETS], and elevate tone for the specified industry.',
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
    setPlan((prev) =>
      prev
        ? {
            ...prev,
            subject_line: editorDraft.subject,
            email_body: editorDraft.body,
            sms_body: editorDraft.sms,
          }
        : prev,
    )
    setLoading(true)
    try {
      setError(null)
      const created = await apiPost('/api/campaigns', {
        goal,
        action: 'schedule',
        plan_preview: {
          ...plan,
          subject_line: editorDraft.subject,
          email_body: editorDraft.body,
          sms_body: editorDraft.sms,
        },
      })
      setCampaign(created)
      setEditing(false)
      setPlan(null)
      setSegmentSummary([])
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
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
      await apiPost(`/api/campaigns/${campaign.id}/send`, {})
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
        segment: plan.segment,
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
    if (plan) {
      setSegmentSummary(plan.segment_breakdown || [])
    }
  }, [plan])

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-[rgba(233,240,245,0.55)]">Strategy Console</div>
              <div className="mt-2 text-xl font-semibold text-white">New Campaign Blueprint</div>
            </div>
            <div className="rounded-full border border-[rgba(255,255,255,0.08)] px-3 py-1 text-[11px] text-[rgba(233,240,245,0.65)]">Agent v1.0</div>
          </div>
          <div className="mt-3 text-sm text-[rgba(233,240,245,0.68)]">Describe your campaign goal in plain English.</div>
          <textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="mt-4 h-32 w-full rounded-2xl border border-[rgba(0,200,5,0.15)] bg-[rgba(12,24,38,0.9)] px-4 py-3 text-sm text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.45)] focus:outline-none"
            placeholder="e.g. Re-engage SaaS customers who haven't opened emails in 30 days with a discount offer"
          />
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
              disabled={!campaign || campaign?.status === 'Sent' || loading}
              onClick={() => sendNow()}
              className="rounded-full border border-[rgba(233,240,245,0.18)] px-4 py-2 text-sm text-[rgba(233,240,245,0.75)] transition hover:border-[rgba(0,200,5,0.35)] hover:text-white disabled:opacity-40"
            >
              Send Now (Mock)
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
        </div>

        {preview ? (
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.28em] text-[rgba(233,240,245,0.55)]">Preview</div>
                <div className="mt-2 text-lg font-semibold text-white">{preview.name}</div>
                <div className="mt-1 text-xs text-[rgba(233,240,245,0.55)]">Status: {preview.status}</div>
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
          <div className="text-sm font-semibold text-[rgba(233,240,245,0.92)]">MVP Notes</div>
          <div className="mt-2 leading-relaxed">No real email/SMS sending. “Send Now” generates mock analytics.</div>
        </div>
      </div>
    </div>
  )
}
