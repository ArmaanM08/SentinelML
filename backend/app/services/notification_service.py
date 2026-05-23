from __future__ import annotations

import smtplib
from email.message import EmailMessage

from app.core.config import settings


class NotificationService:
    def send_email(self, subject: str, body: str, recipients: list[str] | None = None) -> bool:
        targets = recipients or [recipient.strip() for recipient in settings.alert_recipients.split(',') if recipient.strip()]
        if not targets or not settings.smtp_host:
            return False

        message = EmailMessage()
        message['From'] = settings.smtp_from_address
        message['To'] = ', '.join(targets)
        message['Subject'] = subject
        message.set_content(body)

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=20) as client:
            client.starttls()
            if settings.smtp_username:
                client.login(settings.smtp_username, settings.smtp_password)
            client.send_message(message)
        return True
