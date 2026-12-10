from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db.models import Avg, Count
from django.db.models.functions import TruncDate
from django.utils import timezone

from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import StudyNote, UserProfile


User = get_user_model()


# Administrator permission

class IsAdministrator(BasePermission):
    message = "Administrator access is required."

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_staff
            and user.role == User.Role.ADMIN
        )


# Administrator analytics

class AdminAnalyticsView(APIView):
    permission_classes = [IsAdministrator]

    def get(self, request):
        today = timezone.localdate()
        week_start = today - timedelta(days=6)

        users = User.objects.all()

        notes = StudyNote.objects.filter(
            user__isnull=False,
        )

        profiles = UserProfile.objects.all()

        # Account statistics

        total_users = users.count()

        new_users_week = users.filter(
            date_joined__date__range=(
                week_start,
                today,
            ),
        ).count()

        # Study statistics

        total_notes = notes.count()

        scored_notes = notes.filter(
            score__isnull=False,
        )

        quiz_stats = scored_notes.aggregate(
            total=Count("id"),
            average=Avg("score"),
        )

        total_quizzes = quiz_stats["total"]

        average = quiz_stats["average"]

        avg_score = (
            round(average)
            if average is not None
            else None
        )

        # User activity

        active_today = profiles.filter(
            last_active__date=today,
        ).count()

        active_week = profiles.filter(
            last_active__date__range=(
                week_start,
                today,
            ),
        ).count()

        # Daily registrations

        signup_records = (
            users.filter(
                date_joined__date__range=(
                    week_start,
                    today,
                ),
            )
            .annotate(
                day=TruncDate("date_joined"),
            )
            .values("day")
            .annotate(
                total=Count("id"),
            )
            .order_by("day")
        )

        signups_by_day = {
            (week_start + timedelta(days=i)).isoformat(): 0
            for i in range(7)
        }

        for record in signup_records:
            signups_by_day[
                record["day"].isoformat()
            ] = record["total"]

        # Most studied topics

        topic_records = (
            notes.exclude(topic="")
            .exclude(topic__iexact="Unknown")
            .values("topic")
            .annotate(
                total=Count("id"),
            )
            .order_by("-total", "topic")[:10]
        )

        top_topics = [
            [record["topic"], record["total"]]
            for record in topic_records
        ]

        return Response({
            "total_users": total_users,
            "total_notes": total_notes,
            "total_quizzes": total_quizzes,
            "avg_score": avg_score,
            "active_today": active_today,
            "active_week": active_week,
            "new_users_week": new_users_week,
            "signups_by_day": signups_by_day,
            "top_topics": top_topics,
        })
