from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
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


# --- PROFILE VIEWS ---

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_stats(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    serializer = UserProfileSerializer(profile)
    return Response(serializer.data)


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

    # Single Gemini call — three outputs
    result = analyze_note(note_text, profile)

    explanation = result.get('explanation', '')
    questions = result.get('questions', [])
    topic = result.get('topic', 'Unknown')

    # Save note
    obj = StudyNote.objects.create(
        user=request.user,
        note=note_text,
        explanation=explanation,
        questions=questions,
        topic=topic,
    )

    # Update usage count
    profile.total_notes += 1

    # Update topic_stats
    stats = profile.topic_stats or {}
    stats[topic] = stats.get(topic, 0) + 1
    profile.topic_stats = stats
    profile.save()

    return Response(StudyNoteSerializer(obj).data)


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
