"""Celery app. Run from backend/src with: celery -A worker worker -l info"""
from celery import Celery
from celery.signals import worker_ready

from config import get_settings

celery_app = Celery("chatbot", broker=get_settings().CELERY_BROKER_URL, include=["tasks"])
celery_app.conf.update(
    # Progress lives in PostgreSQL, so no result backend is needed.
    task_ignore_result=True,
    # Redeliver a task if its worker dies. Tasks are safe to run twice.
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    worker_prefetch_multiplier=1,
    task_soft_time_limit=15 * 60,
    task_time_limit=16 * 60,
    broker_connection_retry_on_startup=True,
    # Needed by Flower.
    worker_send_task_events=True,
    task_send_sent_event=True,
)


@worker_ready.connect
def _index_leftovers(sender, **_):
    """Pick up work that was saved while the broker or worker was down."""
    sender.app.send_task("tasks.index_pending")
