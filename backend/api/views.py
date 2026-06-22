from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import date, timedelta
from .models import StudyNote, UserProfile
from .serializers import StudyNoteSerializer, UserProfileSerializer
from .ai_engine import analyze_note

# --- AUTH VIEWS ---

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')

    if not username or not password or not email:
        return Response({'error': 'All fields required.'}, status=400)

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already taken.'}, status=400)

    if User.objects.filter(email=email).exists():
        return Response({'error': 'Email already registered.'}, status=400)

    user = User.objects.create_user(username=username, email=email, password=password)
    UserProfile.objects.create(user=user)

    refresh = RefreshToken.for_user(user)
    return Response({
        'message': 'Account created successfully.',
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'username': user.username,
        'is_staff': user.is_staff,
    }, status=201)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)
    if not user:
        return Response({'error': 'Invalid credentials.'}, status=401)

    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'username': user.username,
        'is_staff': user.is_staff,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    try:
        refresh_token = request.data.get('refresh')
        token = RefreshToken(refresh_token)
        token.blacklist()
        return Response({'message': 'Logged out successfully.'})
    except Exception:
        return Response({'error': 'Invalid token.'}, status=400)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    current_password = request.data.get('current_password')
    new_password = request.data.get('new_password')

    if not current_password or not new_password:
        return Response({'error': 'Both current and new password required.'}, status=400)

    if len(new_password) < 6:
        return Response({'error': 'New password must be at least 6 characters.'}, status=400)

    user = request.user
    if not user.check_password(current_password):
        return Response({'error': 'Current password is incorrect.'}, status=400)

    user.set_password(new_password)
    user.save()

    return Response({'message': 'Password changed successfully.'})


# --- PROFILE VIEWS ---

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_stats(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    serializer = UserProfileSerializer(profile)
    data = serializer.data
    data['is_staff'] = request.user.is_staff
    return Response(data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    serializer = UserProfileSerializer(profile, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


# --- STUDY VIEWS ---

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def explain_note(request):
    note_text = request.data.get('note')
    if not note_text:
        return Response({'error': 'No note provided.'}, status=400)

    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    result = analyze_note(note_text, profile)

    explanation = result.get('explanation', '')
    questions = result.get('questions', [])
    topic = result.get('topic', 'Unknown')

    obj = StudyNote.objects.create(
        user=request.user,
        note=note_text,
        explanation=explanation,
        questions=questions,
        topic=topic,
    )

    profile.total_notes += 1

    stats = profile.topic_stats or {}
    stats[topic] = stats.get(topic, 0) + 1
    profile.topic_stats = stats

    today = date.today()
    if profile.last_study_date == today:
        pass
    elif profile.last_study_date == today - timedelta(days=1):
        profile.streak += 1
    else:
        profile.streak = 1
    profile.last_study_date = today

    profile.save()

    return Response(StudyNoteSerializer(obj).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_quiz(request):
    note_id = request.data.get('note_id')
    answers = request.data.get('answers')

    if not note_id or answers is None:
        return Response({'error': 'note_id and answers required.'}, status=400)

    try:
        note = StudyNote.objects.get(id=note_id, user=request.user)
    except StudyNote.DoesNotExist:
        return Response({'error': 'Note not found.'}, status=404)

    questions = note.questions
    total = len(questions)
    correct = 0
    results = []

    for i, q in enumerate(questions):
        correct_idx = ['A', 'B', 'C', 'D'].index(q['answer'])
        selected_idx = answers.get(str(i))
        is_correct = selected_idx == correct_idx
        if is_correct:
            correct += 1
        results.append({
            'question': q['question'],
            'selected': selected_idx,
            'correct_idx': correct_idx,
            'is_correct': is_correct,
        })

    score = round((correct / total) * 100) if total > 0 else 0

    note.quiz_results = results
    note.score = score
    note.save()

    profile = request.user.profile
    stats = profile.topic_stats or {}
    if score < 50:
        stats[note.topic] = max(stats.get(note.topic, 0), 5)
    profile.topic_stats = stats
    profile.save()

    return Response({'score': score, 'correct': correct, 'total': total, 'results': results})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_history(request):
    notes = StudyNote.objects.filter(user=request.user).order_by('-created_at')
    return Response(StudyNoteSerializer(notes, many=True).data)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def clear_history(request):
    StudyNote.objects.filter(user=request.user).delete()
    return Response({'message': 'History cleared.'})
