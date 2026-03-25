from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select

from agent.campaign_agent import plan_campaign
from auth import _set_user_id_ctx
from db import session_scope
from models import AgentLogOut, AgentPlanRequest, AgentPlanResponse
from orm import AgentActivityLog, Contact
from segmentation_pg import get_segment_breakdown


router = APIRouter(
    prefix="/api/agent",
    tags=["agent"],
    dependencies=[Depends(_set_user_id_ctx)],
)


@router.post("/plan-campaign", response_model=AgentPlanResponse)
def agent_plan_campaign(payload: AgentPlanRequest) -> AgentPlanResponse:
    with session_scope() as s:
        breakdown = get_segment_breakdown(s)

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

    with session_scope() as s:
        # audience count = number of contacts in that segment
        if plan.segment:
            audience_count = (
                s.execute(
                    select(Contact.id).where(Contact.tags.like(f"%{plan.segment}%"))
                )
                .scalars()
                .all()
            )
            audience_count_val = len(audience_count)
        else:
            audience_count_val = 0

        breakdown_map = {item["name"]: item for item in breakdown}
        if plan.segment in breakdown_map:
            audience_count_val = int(breakdown_map[plan.segment]["contact_count"])

        now = datetime.now(timezone.utc)
        for msg in activity:
            s.add(
                AgentActivityLog(
                    campaign_id=None,
                    message=msg,
                    created_at=now,
                )
            )

    return AgentPlanResponse(
        segment=plan.segment,
        subject_line=plan.subject_line,
        email_body=plan.email_body,
        sms_body=plan.sms_body,
        recommended_send_time=plan.recommended_send_time,
        reasoning=plan.reasoning,
        audience_count=audience_count_val,
        activity=activity,
        segment_breakdown=breakdown,
    )


@router.get("/activity", response_model=list[AgentLogOut])
def list_activity(limit: int = 50) -> list[AgentLogOut]:
    limit = max(1, min(200, limit))
    with session_scope() as s:
        rows = (
            s.execute(
                select(AgentActivityLog)
                .order_by(AgentActivityLog.created_at.desc())
                .limit(limit)
            )
            .scalars()
            .all()
        )
        return [
            AgentLogOut(
                id=r.id,
                campaign_id=r.campaign_id,
                message=r.message,
                created_at=r.created_at,
            )
            for r in rows
        ]
