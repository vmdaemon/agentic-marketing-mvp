from __future__ import annotations

import json
import os
from dataclasses import dataclass

import httpx

from agent.prompts import CAMPAIGN_AGENT_SYSTEM_PROMPT


OLLAMA_URL = "http://localhost:11434"
DEFAULT_MODEL = "llama3"
FALLBACK_MODEL = "mistral"
try:
    TIMEOUT_S = float(os.environ.get("OLLAMA_TIMEOUT_SECONDS", "8"))
except ValueError:
    TIMEOUT_S = 8.0


@dataclass(frozen=True)
class AgentPlan:
    segment: str
    subject_line: str
    email_body: str
    sms_body: str
    recommended_send_time: str
    reasoning: str


def _format_segment_summary(segments: list[dict]) -> str:
    lines = []
    for seg in segments:
        lines.append(
            f"- {seg['name']}: {seg['contact_count']} contacts · avg engagement {seg['avg_engagement']:.2f} · typical send {seg['recommended_send_time']}"
        )
    return "\n".join(lines)


def _ollama_chat(model: str, goal: str, segments: list[dict]) -> dict:
    segment_names = [seg["name"] for seg in segments]
    segment_summary = _format_segment_summary(segments)
    payload = {
        "model": model,
        "stream": False,
        "format": "json",
        "messages": [
            {"role": "system", "content": CAMPAIGN_AGENT_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Company: Agentic Marketing Campaigner\n"
                    f"Timezone: UTC\n"
                    f"Available audience segments: {segment_names}\n"
                    f"Segment intelligence:\n{segment_summary}\n\n"
                    f"Campaign goal: {goal}\n"
                ),
            },
        ],
    }

    # Use explicit connect/read/write timeouts so we fail fast when Ollama isn't running.
    timeout = httpx.Timeout(
        connect=0.5, read=TIMEOUT_S, write=TIMEOUT_S, pool=TIMEOUT_S
    )
    with httpx.Client(timeout=timeout) as client:
        # Fast pre-flight check: avoids hanging when Ollama isn't running.
        client.get(f"{OLLAMA_URL}/api/tags")
        r = client.post(f"{OLLAMA_URL}/api/chat", json=payload)
        r.raise_for_status()
        data = r.json()
        content = data.get("message", {}).get("content", "")
        return json.loads(content)


def plan_campaign(goal: str, segments: list[dict]) -> tuple[AgentPlan, list[str], str]:
    activity: list[str] = []
    activity.append(f"Received goal → '{goal[:80] + ('…' if len(goal) > 80 else '')}'")
    segment_names = [seg["name"] for seg in segments]
    segment_summary_text = _format_segment_summary(segments) if segments else ""
    activity.append(f"Loaded segments → {', '.join(segment_names)}")
    if segment_summary_text:
        activity.append(f"Segment intelligence → {segment_summary_text}")

    chosen_model = DEFAULT_MODEL
    try:
        activity.append(
            f"Calling Ollama ({DEFAULT_MODEL}) → generating structured campaign plan"
        )
        plan_json = _ollama_chat(DEFAULT_MODEL, goal=goal, segments=segments)
    except Exception:
        chosen_model = FALLBACK_MODEL
        try:
            activity.append(f"Primary model failed → retrying with {FALLBACK_MODEL}")
            plan_json = _ollama_chat(FALLBACK_MODEL, goal=goal, segments=segments)
        except Exception:
            activity.append("Ollama unreachable → returning mock campaign plan")
            fallback_segment = segment_names[0] if segment_names else "general"
            plan_json = {
                "segment": fallback_segment,
                "subject_line": "We saved you a spot — 20% off this week",
                "email_body": (
                    "<div>"
                    "<h2>Welcome back — let’s get you momentum</h2>"
                    "<p>Hi there,</p>"
                    "<p>We noticed you haven’t had a chance to check in lately. To make it easy to jump back in, "
                    "we’re offering <strong>20% off your next month</strong> this week.</p>"
                    '<p><img src="https://placehold.co/600x200" alt="Agentic Marketing Campaigner" /></p>'
                    "<p>In just a few minutes, you can:</p>"
                    "<ul><li>Reconnect your workspace</li><li>Turn on weekly insights</li><li>Invite one teammate</li></ul>"
                    '<p><a href="https://agentic.local"><strong>Reactivate with 20% off</strong></a></p>'
                    "<p>— Agentic Marketing Campaigner</p>"
                    "</div>"
                ),
                "sms_body": "Agentic Marketing Campaigner: Come back this week for 20% off your next month. Reactivate here: https://agentic.local Reply STOP to unsubscribe",
                "recommended_send_time": "Tuesday 09:00",
                "reasoning": "Re-engagement offers typically perform best mid-week mornings; SaaS users check inbox early in workday.",
            }

    plan = AgentPlan(
        segment=str(
            plan_json.get("segment", segment_names[0] if segment_names else "general")
        ),
        subject_line=str(plan_json.get("subject_line", ""))[:60],
        email_body=str(plan_json.get("email_body", "")),
        sms_body=str(plan_json.get("sms_body", ""))[:200],
        recommended_send_time=str(plan_json.get("recommended_send_time", "")),
        reasoning=str(plan_json.get("reasoning", "")),
    )

    activity.append(f"Selected segment → {plan.segment}")
    if plan.reasoning:
        activity.append(f"Agent explanation → {plan.reasoning}")
    activity.append("Generated subject/body/SMS → ready for approval")
    activity.append(f"Recommended send time → {plan.recommended_send_time}")

    return plan, activity, chosen_model
