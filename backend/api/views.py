import logging
from datetime import timedelta

from django.contrib.auth import authenticate, get_user_model
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import (
    AnonRateThrottle,
    UserRateThrottle,
    ScopedRateThrottle,
)
from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.settings import api_settings
from rest_framework_simplejwt.token_blacklist.models import (
    OutstandingToken,
    BlacklistedToken,
)

from .models import StudyNote, UserProfile

from .serializers import (
    RegisterSerializer,
    UserSerializer,
    LoginSerializer,
    LogoutSerializer,
    ChangePasswordSerializer,
    PersonalInformationSerializer,
    UserProfileSerializer,
    StudyInputSerializer,
    StudyNoteSerializer,
    StudyHistorySerializer,
    QuizSubmitSerializer,
    QuizResultSerializer,
)

from .ai_engine import analyze_note, AIError


User = get_user_model()

logger = logging.getLogger(__name__)


# Shared utilities

def get_profile(user):
    profile, _ = UserProfile.objects.get_or_create(
        user=user
    )

    return profile


def update_activity(user):
    profile = get_profile(user)

    now = timezone.now()

    if profile.last_active < now - timedelta(minutes=5):
        UserProfile.objects.filter(
            pk=profile.pk
        ).update(last_active=now)

        profile.last_active = now

    return profile


def create_auth_response(user):
    refresh = RefreshToken.for_user(user)

    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "username": user.username,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "role": user.role,
        "is_staff": user.is_staff,
        "user": UserSerializer(user).data,
    }


def revoke_user_tokens(user):
    tokens = OutstandingToken.objects.filter(
        user=user
    )

    for token in tokens.iterator():
        BlacklistedToken.objects.get_or_create(
            token=token
        )


# Shared authenticated view

class AuthenticatedAPIView(APIView):
    permission_classes = [IsAuthenticated]


# Registration

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer

    permission_classes = [AllowAny]

    authentication_classes = []

    throttle_classes = [
        AnonRateThrottle,
        ScopedRateThrottle,
    ]

    throttle_scope = "register"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        user = serializer.save()

        data = create_auth_response(user)

        data["message"] = (
            "Account created successfully."
        )

        return Response(
            data,
            status=status.HTTP_201_CREATED,
        )


# Alternative sign-in

class LoginView(APIView):
    permission_classes = [AllowAny]

    authentication_classes = []

    throttle_classes = [
        AnonRateThrottle,
        ScopedRateThrottle,
    ]

    throttle_scope = "login"

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        identifier = serializer.validated_data[
            "identifier"
        ]

        password = serializer.validated_data[
            "password"
        ]

        # The custom authentication backend
        # resolves username, email or verified phone.

        user = authenticate(
            request=request,
            username=identifier,
            password=password,
        )

        if user is None or not user.is_active:
            return Response(
                {
                    "error": "Invalid credentials."
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )

        user.last_login = timezone.now()

        user.save(
            update_fields=["last_login"]
        )

        update_activity(user)

        return Response(
            create_auth_response(user)
        )


# Logout

class LogoutView(AuthenticatedAPIView):

    def post(self, request):
        serializer = LogoutSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        try:
            token = RefreshToken(
                serializer.validated_data["refresh"]
            )

            token_user_id = token.get(
                api_settings.USER_ID_CLAIM
            )

            current_user_id = getattr(
                request.user,
                api_settings.USER_ID_FIELD,
            )

            if str(token_user_id) != str(current_user_id):
                return Response(
                    {
                        "error": "Invalid refresh token."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            token.blacklist()

        except TokenError:
            return Response(
                {
                    "error": (
                        "Invalid or expired refresh token."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response({
            "message": "Logged out successfully."
        })


# Password change

class ChangePasswordView(AuthenticatedAPIView):
    throttle_classes = [
        UserRateThrottle,
        ScopedRateThrottle,
    ]

    throttle_scope = "password_change"

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={"request": request},
        )

        serializer.is_valid(
            raise_exception=True
        )

        with transaction.atomic():
            user = serializer.save()

            revoke_user_tokens(user)

        return Response({
            "message": (
                "Password changed successfully. "
                "Please sign in again."
            ),
            "reauthenticate": True,
        })


# Personal information

class PersonalInformationView(
    generics.RetrieveUpdateAPIView
):
    permission_classes = [IsAuthenticated]

    serializer_class = PersonalInformationSerializer

    http_method_names = [
        "get",
        "patch",
        "head",
        "options",
    ]

    def get_object(self):
        return self.request.user

    def perform_update(self, serializer):
        serializer.save()

        update_activity(self.request.user)


# Academic profile and statistics

class ProfileView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]

    serializer_class = UserProfileSerializer

    def get_object(self):
        return update_activity(
            self.request.user
        )

    def retrieve(self, request, *args, **kwargs):
        profile = self.get_object()

        data = dict(
            self.get_serializer(profile).data
        )

        today = timezone.localdate()

        if (
            profile.last_study_date is None
            or profile.last_study_date
            < today - timedelta(days=1)
        ):
            data["streak"] = 0

        return Response(data)


# Academic profile update

class ProfileUpdateView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated]

    serializer_class = UserProfileSerializer

    http_method_names = [
        "patch",
        "options",
    ]

    def get_object(self):
        return get_profile(
            self.request.user
        )

    def perform_update(self, serializer):
        serializer.save(
            last_active=timezone.now()
        )


# AI study generation

class ExplainNoteView(AuthenticatedAPIView):
    throttle_classes = [
        UserRateThrottle,
        ScopedRateThrottle,
    ]

    throttle_scope = "ai_generation"

    def post(self, request):
        serializer = StudyInputSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        note_text = serializer.validated_data[
            "note"
        ]

        profile = get_profile(request.user)

        # Perform the external AI request before
        # opening a database transaction.

        try:
            result = analyze_note(
                note_text,
                profile,
            )

        except AIError as exc:
            return Response(
                {
                    "error": str(exc),
                    "retryable": True,
                },
                status=exc.status_code,
            )

        except Exception:
            logger.exception(
                "Unexpected study generation failure."
            )

            return Response(
                {
                    "error": (
                        "Unable to generate study content. "
                        "Please try again."
                    )
                },
                status=(
                    status.HTTP_500_INTERNAL_SERVER_ERROR
                ),
            )

        # Only successful AI generations reach here.
        # Study records and statistics are saved together.

        with transaction.atomic():
            profile = (
                UserProfile.objects
                .select_for_update()
                .get(pk=profile.pk)
            )

            topic = result["topic"].strip()

            stats = profile.topic_stats or {}

            # Reuse an existing topic spelling
            # when only letter casing differs.

            topic = next(
                (
                    existing
                    for existing in stats
                    if existing.casefold()
                    == topic.casefold()
                ),
                topic,
            )

            study = StudyNote.objects.create(
                user=request.user,
                note=note_text,
                explanation=result["explanation"],
                topic=topic,
                questions=result["questions"],
            )

            profile.total_notes += 1

            stats[topic] = stats.get(topic, 0) + 1

            profile.topic_stats = stats

            today = timezone.localdate()

            if profile.last_study_date == today:
                pass

            elif (
                profile.last_study_date
                == today - timedelta(days=1)
            ):
                profile.streak += 1

            else:
                profile.streak = 1

            profile.last_study_date = today

            profile.last_active = timezone.now()

            profile.save(
                update_fields=[
                    "total_notes",
                    "topic_stats",
                    "streak",
                    "last_study_date",
                    "last_active",
                ]
            )

        return Response(
            StudyNoteSerializer(study).data,
            status=status.HTTP_201_CREATED,
        )


# Quiz submission

class QuizSubmitView(AuthenticatedAPIView):

    def post(self, request):
        serializer = QuizSubmitSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        note_id = serializer.validated_data[
            "note_id"
        ]

        answers = serializer.validated_data[
            "answers"
        ]

        with transaction.atomic():
            note = get_object_or_404(
                StudyNote.objects.select_for_update(),
                id=note_id,
                user=request.user,
            )

            # Prevent duplicate submissions,
            # including quizzes with a zero score.

            if note.is_quiz_completed:
                return Response(
                    {
                        "error": (
                            "This quiz has already "
                            "been completed."
                        ),
                        "quiz": QuizResultSerializer(
                            note
                        ).data,
                    },
                    status=status.HTTP_409_CONFLICT,
                )

            questions = note.questions

            if (
                not isinstance(questions, list)
                or not questions
            ):
                return Response(
                    {
                        "error": (
                            "This study has no valid quiz."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            expected_keys = {
                str(i)
                for i in range(len(questions))
            }

            if set(answers.keys()) != expected_keys:
                return Response(
                    {
                        "error": (
                            "Answer every question "
                            "before submitting."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            correct = 0

            results = []

            for index, question in enumerate(questions):
                if not isinstance(question, dict):
                    return self.invalid_quiz_response()

                answer = question.get("answer")

                options = question.get("options")

                question_text = question.get("question")

                if (
                    answer not in ("A", "B", "C", "D")
                    or not isinstance(options, list)
                    or len(options) != 4
                    or not isinstance(question_text, str)
                ):
                    return self.invalid_quiz_response()

                correct_index = (
                    "ABCD".index(answer)
                )

                selected_index = answers[
                    str(index)
                ]

                is_correct = (
                    selected_index == correct_index
                )

                if is_correct:
                    correct += 1

                results.append({
                    "question": question_text,
                    "selected": selected_index,
                    "correct_idx": correct_index,
                    "is_correct": is_correct,
                })

            total = len(questions)

            score = round(
                correct / total * 100
            )

            note.quiz_results = results

            note.score = score

            note.quiz_submitted_at = timezone.now()

            note.save(
                update_fields=[
                    "quiz_results",
                    "score",
                    "quiz_submitted_at",
                ]
            )

            profile = get_profile(request.user)

            profile = (
                UserProfile.objects
                .select_for_update()
                .get(pk=profile.pk)
            )

            performance = (
                profile.topic_performance or {}
            )

            topic = note.topic or "Unknown"

            topic_data = performance.get(
                topic,
                {
                    "attempts": 0,
                    "correct_answers": 0,
                    "total_questions": 0,
                },
            )

            topic_data["attempts"] += 1

            topic_data["correct_answers"] += correct

            topic_data["total_questions"] += total

            topic_data["average_score"] = round(
                topic_data["correct_answers"]
                / topic_data["total_questions"]
                * 100
            )

            performance[topic] = topic_data

            profile.topic_performance = performance

            profile.last_active = timezone.now()

            profile.save(
                update_fields=[
                    "topic_performance",
                    "last_active",
                ]
            )

        return Response({
            "id": note.id,
            "score": score,
            "correct": correct,
            "total": total,
            "results": results,
            "is_quiz_completed": True,
            "quiz_submitted_at": note.quiz_submitted_at,
        })

    @staticmethod
    def invalid_quiz_response():
        return Response(
            {
                "error": (
                    "This quiz contains invalid questions. "
                    "Generate a new study instead."
                )
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


# Study history

class StudyHistoryView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]

    serializer_class = StudyHistorySerializer

    def get_queryset(self):
        return StudyNote.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def list(self, request, *args, **kwargs):
        update_activity(request.user)

        return super().list(
            request,
            *args,
            **kwargs,
        )


# Individual study details

class StudyDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]

    serializer_class = StudyNoteSerializer

    def get_queryset(self):
        return StudyNote.objects.filter(
            user=self.request.user
        )


# Individual study deletion

class StudyDeleteView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudyNote.objects.filter(
            user=self.request.user
        )


# Clear study history

class ClearHistoryView(AuthenticatedAPIView):

    def delete(self, request):
        with transaction.atomic():
            StudyNote.objects.filter(
                user=request.user
            ).delete()

        update_activity(request.user)

        return Response({
            "message": "History cleared."
        })


# Study material extraction

from rest_framework.parsers import MultiPartParser

from .serializers import StudyFileUploadSerializer

from .file_extractor import FileExtractionError
from .extraction_controller import (
    extract_file_isolated as extract_file,
)


class StudyFileExtractView(AuthenticatedAPIView):
    parser_classes = [MultiPartParser]

    throttle_classes = [
        UserRateThrottle,
        ScopedRateThrottle,
    ]

    throttle_scope = "file_extraction"

    def post(self, request):
        serializer = StudyFileUploadSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        uploaded_file = serializer.validated_data[
            "file"
        ]

        try:
            result = extract_file(
                uploaded_file
            )

        except FileExtractionError as exc:
            return Response(
                {
                    "error": str(exc),
                    "retryable": exc.status_code >= 500,
                },
                status=exc.status_code,
            )

        except Exception:
            logger.exception(
                "Unexpected file extraction failure."
            )

            return Response(
                {
                    "error": (
                        "Unable to process this file. "
                        "Please try again."
                    ),
                    "retryable": True,
                },
                status=(
                    status.HTTP_500_INTERNAL_SERVER_ERROR
                ),
            )

        return Response(
            result,
            status=status.HTTP_200_OK,
        )
