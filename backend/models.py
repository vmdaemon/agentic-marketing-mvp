from __future__ import annotations

from datetime import datetime

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ContactCreate(BaseModel):
    name: str
    email: str
    phone: str | None = None
    tags: list[str] = Field(default_factory=list)
    company: str | None = None
    industry: str | None = None


class ContactUpdate(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    tags: list[str] | None = None
    company: str | None = None
    industry: str | None = None


class ContactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    phone: str | None
    tags: list[str]
    company: str | None
    industry: str
    created_at: datetime
    last_opened_at: datetime | None = None
    last_clicked_at: datetime | None = None
    total_campaigns_received: int
    engagement_score: float


class AgentPlanRequest(BaseModel):
    goal: str


class SegmentSummary(BaseModel):
    name: str
    contact_count: int
    avg_engagement: float
    recommended_send_time: str


class AgentPlanResponse(BaseModel):
    segment: str
    subject_line: str
    email_body: str
    sms_body: str
    recommended_send_time: str
    reasoning: str
    audience_count: int
    activity: list[str]
    segment_breakdown: list[SegmentSummary]


class CampaignCreateFromGoal(BaseModel):
    goal: str
    name: str | None = None
    industry: str | None = None
    action: Literal["schedule", "draft"] = "schedule"
    plan_preview: AgentPlanResponse | None = None
    segment: str | None = None


class CampaignUpdate(BaseModel):
    name: str | None = None
    goal: str | None = None
    segment: str | None = None
    industry: str | None = None
    email_subject: str | None = None
    email_body: str | None = None
    sms_body: str | None = None
    scheduled_at: datetime | None = None
    schedule_mode: Literal["once", "cron"] | None = None
    timezone: str | None = None
    cron_expr: str | None = None
    next_run_at: datetime | None = None
    status: str | None = None


class CampaignOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    goal: str
    segment: str
    industry: str
    email_subject: str
    email_body: str
    sms_body: str
    scheduled_at: datetime | None
    sent_at: datetime | None = None
    schedule_mode: str | None = None
    timezone: str | None = None
    cron_expr: str | None = None
    next_run_at: datetime | None = None
    status: str
    created_at: datetime


class AnalyticsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    campaign_id: int
    open_rate: float
    click_rate: float
    unsubscribe_rate: float
    sms_delivery_rate: float
    sent_count: int
    opens_by_hour: list[int]
    top_clicked_link: str | None
    created_at: datetime


class AgentLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    campaign_id: int | None
    message: str
    created_at: datetime
