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
    TIMEOUT_S = float(os.environ.get("OLLAMA_TIMEOUT_SECONDS", "180"))
except ValueError:
    TIMEOUT_S = 180.0


@dataclass(frozen=True)
class AgentPlan:
    segment: str
    subject_line: str
    email_body: str
    sms_body: str
    recommended_send_time: str
    reasoning: str


def _ollama_chat(model: str, goal: str, segments: list[str]) -> dict:
    payload = {
        "model": model,
        "stream": False,
        "format": "json",
        "messages": [
            {"role": "system", "content": CAMPAIGN_AGENT_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Company: LaunchPad Marketing\n"
                    f"Timezone: UTC\n"
                    f"Available audience segments: {segments}\n\n"
                    f"Campaign goal: {goal}\n"
                ),
            },
        ],
    }

    with httpx.Client(timeout=TIMEOUT_S) as client:
        r = client.post(f"{OLLAMA_URL}/api/chat", json=payload)
        r.raise_for_status()
        data = r.json()
        content = data.get("message", {}).get("content", "")
        return json.loads(content)


def plan_campaign(goal: str, segments: list[str]) -> tuple[AgentPlan, list[str], str]:
    activity: list[str] = []
    activity.append(f"Received goal → '{goal[:80] + ('…' if len(goal) > 80 else '')}'")
    activity.append(f"Loaded segments → {', '.join(segments)}")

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
            plan_json = {
                "segment": "saas" if "saas" in segments else segments[0],
                "subject_line": "We saved you a spot — 20% off this week",
                "email_body": (
                    "<div>"
                    "<h2>Welcome back — let’s get you momentum</h2>"
                    "<p>Hi there,</p>"
                    "<p>We noticed you haven’t had a chance to check in lately. To make it easy to jump back in, "
                    "we’re offering <strong>20% off your next month</strong> this week.</p>"
                    '<p><img src="https://placehold.co/600x200" alt="LaunchPad Marketing" /></p>'
                    "<p>In just a few minutes, you can:</p>"
                    "<ul><li>Reconnect your workspace</li><li>Turn on weekly insights</li><li>Invite one teammate</li></ul>"
                    '<p><a href="https://launchpad.local"><strong>Reactivate with 20% off</strong></a></p>'
                    "<p>— LaunchPad Marketing</p>"
                    "</div>"
                ),
                "sms_body": "LaunchPad: Come back this week for 20% off your next month. Reactivate here: https://launchpad.local Reply STOP to unsubscribe",
                "recommended_send_time": "Tuesday 09:00",
                "reasoning": "Re-engagement offers typically perform best mid-week mornings; SaaS users check inbox early in workday.",
            }

    plan = AgentPlan(
        segment=str(plan_json.get("segment", segments[0])),
        subject_line=str(plan_json.get("subject_line", ""))[:60],
        email_body=str(plan_json.get("email_body", "")),
        sms_body=str(plan_json.get("sms_body", ""))[:200],
        recommended_send_time=str(plan_json.get("recommended_send_time", "")),
        reasoning=str(plan_json.get("reasoning", "")),
    )

    activity.append(f"Selected segment → {plan.segment}")
    activity.append("Generated subject/body/SMS → ready for approval")
    activity.append(f"Recommended send time → {plan.recommended_send_time}")

    return plan, activity, chosen_model
