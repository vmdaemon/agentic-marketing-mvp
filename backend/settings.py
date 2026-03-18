from __future__ import annotations

from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    smtp_host: str = "127.0.0.1"
    smtp_port: int = 1025
    smtp_username: Optional[str] = None
    smtp_password: Optional[str] = None
    smtp_use_tls: bool = False
    mail_from_address: str = "noreply@launchpadmarketing.ai"
    mail_from_name: str = "LaunchPad Marketing"

    class Config:
        env_prefix = "LP_"


settings = Settings()
