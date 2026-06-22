from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
from .models import StudyNote, UserProfile
import os


@api_view(['POST'])
@permission_classes([AllowAny])
def bootstrap_admin(request):
    secret = request.headers.get('X-Admin-Key')
    expected = os.getenv('ADMIN_BOOTSTRAP_KEY')

    if not expected or secret != expected:
        return Response({'error': 'Unauthorized.'}, status=403)

    username = request.data.get('username')
    if not username:
        return Response({'error': 'username required.'}, status=400)

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response({'error': 'User not found.'}, status=404)

    user.is_staff = True
    user.is_superuser = True
    user.save()

    return Response({'message': f'{username} promoted to admin.'})


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_analytics(request):
    now = timezone.now()
    today = now.date()
    week_ago = today - timedelta(days=7)

    total_users = User.objects.count()
    total_notes = StudyNote.objects.count()
    scored_notes = StudyNote.objects.exclude(score__isnull=True)
    total_quizzes = scored_notes.count()
    avg_score = round(sum(n.score for n in scored_notes) / total_quizzes) if total_quizzes else None

    active_today = UserProfile.objects.filter(last_active__date=today).count()
    active_week = UserProfile.objects.filter(last_active__date__gte=week_ago).count()
    new_users_week = User.objects.filter(date_joined__date__gte=week_ago).count()

    signups_by_day = {}
    for u in User.objects.filter(date_joined__date__gte=week_ago):
        day = u.date_joined.date().isoformat()
        signups_by_day[day] = signups_by_day.get(day, 0) + 1

    topic_totals = {}
    for profile in UserProfile.objects.all():
        for topic, count in (profile.topic_stats or {}).items():
            topic_totals[topic] = topic_totals.get(topic, 0) + count
    top_topics = sorted(topic_totals.items(), key=lambda x: -x[1])[:10]

    return Response({
        'total_users': total_users,
        'total_notes': total_notes,
        'total_quizzes': total_quizzes,
        'avg_score': avg_score,
        'active_today': active_today,
        'active_week': active_week,
        'new_users_week': new_users_week,
        'signups_by_day': signups_by_day,
        'top_topics': top_topics,
    })
