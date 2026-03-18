from __future__ import annotations

from fastapi import APIRouter

from segmentation import get_segment_breakdown
from agent.campaign_agent import plan_campaign
from database import get_conn
from models import AgentLogOut, AgentPlanRequest, AgentPlanResponse


router = APIRouter(prefix="/api/agent", tags=["agent"])


@router.post("/plan-campaign", response_model=AgentPlanResponse)
def agent_plan_campaign(payload: AgentPlanRequest) -> AgentPlanResponse:
    with get_conn() as conn:
        breakdown = get_segment_breakdown(conn)

    if not breakdown:
        breakdown = [
            {
                "name": "general",
                "contact_count": 0,
                "avg_engagement": 0.0,
                "recommended_send_time": "Tuesday 09:00",
            }
        ]

    plan, activity, _model_used = plan_campaign(goal=payload.goal, segments=breakdown)

    with get_conn() as conn:
        # audience count = number of contacts in that segment
        r = conn.execute(
            "SELECT COUNT(*) as c FROM contacts WHERE tags LIKE ?",
            (f"%{plan.segment}%",),
        ).fetchone()
        audience_count = int(r["c"]) if r else 0

        breakdown_map = {item["name"]: item for item in breakdown}
        if plan.segment in breakdown_map:
            audience_count = breakdown_map[plan.segment]["contact_count"]

        for msg in activity:
            conn.execute(
                "INSERT INTO agent_activity_log (campaign_id, message, created_at) VALUES (?, ?, ?)",
                (None, msg, __import__("datetime").datetime.utcnow().isoformat()),
            )

    return AgentPlanResponse(
        segment=plan.segment,
        subject_line=plan.subject_line,
        email_body=plan.email_body,
        sms_body=plan.sms_body,
        recommended_send_time=plan.recommended_send_time,
        reasoning=plan.reasoning,
        audience_count=audience_count,
        activity=activity,
        segment_breakdown=breakdown,
    )


@router.get("/activity", response_model=list[AgentLogOut])
def list_activity(limit: int = 50) -> list[AgentLogOut]:
    limit = max(1, min(200, limit))
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM agent_activity_log ORDER BY created_at DESC LIMIT ?",
            (limit,),
        ).fetchall()

    out: list[AgentLogOut] = []
    for r in rows:
        out.append(
            AgentLogOut(
                id=r["id"],
                campaign_id=r["campaign_id"],
                message=r["message"],
                created_at=__import__("datetime").datetime.fromisoformat(
                    r["created_at"]
                ),
            )
        )
    return out
