"""Helper utilities for creating in-app notifications."""
from django.contrib.auth import get_user_model
from .models import Notification


def create_notification(
    user,
    title: str,
    message: str,
    notification_type: str = Notification.NotificationType.SYSTEM,
    action_url: str = '',
) -> Notification:
    """Create a single notification for a user."""
    return Notification.objects.create(
        user=user,
        title=title,
        message=message,
        notification_type=notification_type,
        action_url=action_url,
    )


def notify_users(
    users,
    title: str,
    message: str,
    notification_type: str = Notification.NotificationType.SYSTEM,
    action_url: str = '',
):
    """Bulk-create identical notifications for an iterable of users."""
    items = [
        Notification(
            user=user,
            title=title,
            message=message,
            notification_type=notification_type,
            action_url=action_url,
        )
        for user in users
    ]
    if items:
        Notification.objects.bulk_create(items)


def notify_group_participants(
    group,
    title: str,
    message: str,
    notification_type: str = Notification.NotificationType.SESSION_START,
    action_url: str = '/participant',
):
    """Notify all active participants enrolled in a group."""
    memberships = group.memberships.filter(status='active').select_related('participant')
    participants = [m.participant for m in memberships]
    notify_users(
        participants,
        title=title,
        message=message,
        notification_type=notification_type,
        action_url=action_url,
    )


def notify_platform_admins(
    title: str,
    message: str,
    notification_type: str = Notification.NotificationType.ACCOUNT_STATUS,
    action_url: str = '/admin/pending',
):
    """Notify all active platform administrators."""
    User = get_user_model()
    admins = User.objects.filter(role='platform_admin', is_active=True)
    notify_users(
        admins,
        title=title,
        message=message,
        notification_type=notification_type,
        action_url=action_url,
    )

