from __future__ import annotations

import re
import smtplib
from email.message import EmailMessage
from email.utils import formataddr
from typing import Iterable, Mapping

from settings import settings

_TAG_RE = re.compile(r"<[^>]+>")


def _strip_html(html: str) -> str:
    return _TAG_RE.sub("", html or "").strip()


def send_campaign_email(
    *,
    subject: str,
    html_body: str,
    recipients: Iterable[Mapping[str, str]],
    unsubscribe_url_by_recipient: Mapping[str, str] | None = None,
) -> int:
    recipients = list(recipients)
    if not recipients:
        return 0

    from_header = formataddr((settings.mail_from_name, settings.mail_from_address))
    plain_text = _strip_html(html_body)

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        if settings.smtp_use_tls:
            server.starttls()
        if settings.smtp_username:
            server.login(settings.smtp_username, settings.smtp_password or "")

        sent_count = 0
        unsubscribe_url_by_recipient = unsubscribe_url_by_recipient or {}

        for recipient in recipients:
            email = recipient["email"]
            unsub_url = unsubscribe_url_by_recipient.get(email)

            html = html_body or "<p></p>"
            if unsub_url:
                html = (
                    html
                    + f'\n<hr /><p style="font-size:12px;color:#666">'
                    + f'<a href="{unsub_url}">Unsubscribe</a>'
                    + "</p>"
                )

            msg = EmailMessage()
            msg["Subject"] = subject
            msg["From"] = from_header
            msg["To"] = formataddr((recipient.get("name") or "", email))

            if plain_text:
                msg.set_content(plain_text)
            else:
                msg.set_content(" ")
            msg.add_alternative(html, subtype="html")

            server.send_message(msg)
            sent_count += 1

    return sent_count
