from __future__ import annotations

from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    smtp_host: str = "127.0.0.1"
    smtp_port: int = 1025
    smtp_username: Optional[str] = None
    smtp_password: Optional[str] = None
    smtp_use_tls: bool = False
    mail_from_address: str = "noreply@agenticmarketingcampaigner.ai"
    mail_from_name: str = "Agentic Marketing Campaigner"

    # SMS
    sms_test_phone: str | None = None
    sms_provider: str = "mock"  # textbelt | twilio | mock
    sms_mode: str = "auto"  # auto | test | real | mock

    textbelt_key: str = "textbelt"
    textbelt_endpoint: str = "https://textbelt.com/text"

    twilio_account_sid: str | None = None
    twilio_auth_token: str | None = None
    twilio_from_number: str | None = None
    twilio_webhook_auth_token: str | None = None

    class Config:
        env_prefix = "LP_"


settings = Settings()
