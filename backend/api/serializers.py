from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError, transaction

from rest_framework import serializers

from .models import StudyNote, UserProfile, phone_validator


User = get_user_model()


# Account registration

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    confirm_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    phone_number = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
        max_length=16,
    )

    class Meta:
        model = User

        fields = [
            "first_name",
            "last_name",
            "username",
            "email",
            "phone_number",
            "password",
            "confirm_password",
        ]

        extra_kwargs = {
            "first_name": {"required": True},
            "last_name": {"required": True},
            "email": {"required": True},
        }

    def validate_username(self, value):
        value = User.normalize_username(value.strip())

        if User.objects.filter(
            username__iexact=value
        ).exists():
            raise serializers.ValidationError(
                "This username is already taken."
            )

        return value

    def validate_email(self, value):
        value = value.strip().lower()

        if User.objects.filter(
            email__iexact=value
        ).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value

    def validate_phone_number(self, value):
        if not value:
            return None

        value = value.strip()

        try:
            phone_validator(value)

        except DjangoValidationError as exc:
            raise serializers.ValidationError(
                exc.messages
            )

        if User.objects.filter(
            phone_number=value
        ).exists():
            raise serializers.ValidationError(
                "This phone number is already registered."
            )

        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        user = User(
            username=attrs["username"],
            email=attrs["email"],
            first_name=attrs["first_name"],
            last_name=attrs["last_name"],
        )

        try:
            validate_password(
                attrs["password"],
                user=user,
            )

        except DjangoValidationError as exc:
            raise serializers.ValidationError({
                "password": exc.messages
            })

        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")

        try:
            with transaction.atomic():
                user = User.objects.create_user(
                    **validated_data
                )

                UserProfile.objects.get_or_create(
                    user=user
                )

                return user

        except IntegrityError:
            raise serializers.ValidationError(
                "An account with these details already exists."
            )


# Safe account representation

class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            "id",
            "first_name",
            "last_name",
            "username",
            "email",
            "phone_number",
            "role",
            "is_email_verified",
            "is_phone_verified",
            "is_staff",
            "date_joined",
            "last_login",
        ]

        read_only_fields = fields


# Login input

class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(
        max_length=254,
    )

    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    def validate_identifier(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Enter your username, email or phone number."
            )

        return value


# Logout input

class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(
        write_only=True,
    )


# Personal information update

class PersonalInformationSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = User

        fields = [
            "first_name",
            "last_name",
        ]


# Academic profile

class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True,
    )

    first_name = serializers.CharField(
        source="user.first_name",
        read_only=True,
    )

    last_name = serializers.CharField(
        source="user.last_name",
        read_only=True,
    )

    email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    phone_number = serializers.CharField(
        source="user.phone_number",
        read_only=True,
        allow_null=True,
    )

    role = serializers.CharField(
        source="user.role",
        read_only=True,
    )

    is_staff = serializers.BooleanField(
        source="user.is_staff",
        read_only=True,
    )

    is_email_verified = serializers.BooleanField(
        source="user.is_email_verified",
        read_only=True,
    )

    is_phone_verified = serializers.BooleanField(
        source="user.is_phone_verified",
        read_only=True,
    )

    class Meta:
        model = UserProfile

        fields = [
            "username",
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "role",
            "is_staff",
            "is_email_verified",
            "is_phone_verified",
            "avatar_url",
            "university",
            "department",
            "city",
            "language",
            "level",
            "study_goal",
            "exam_focus",
            "topic_stats",
            "topic_performance",
            "streak",
            "last_study_date",
            "total_notes",
            "last_active",
            "created_at",
        ]

        read_only_fields = [
            "topic_stats",
            "topic_performance",
            "streak",
            "last_study_date",
            "total_notes",
            "last_active",
            "created_at",
        ]

    def validate_avatar_url(self, value):
        if value and not value.startswith("https://"):
            raise serializers.ValidationError(
                "Avatar URL must use HTTPS."
            )

        return value


# Password change

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    new_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    confirm_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    def validate_old_password(self, value):
        user = self.context["request"].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "Current password is incorrect."
            )

        return value

    def validate(self, attrs):
        user = self.context["request"].user

        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        if attrs["old_password"] == attrs["new_password"]:
            raise serializers.ValidationError({
                "new_password": (
                    "Choose a password different from "
                    "your current password."
                )
            })

        try:
            validate_password(
                attrs["new_password"],
                user=user,
            )

        except DjangoValidationError as exc:
            raise serializers.ValidationError({
                "new_password": exc.messages
            })

        return attrs

    def save(self, **kwargs):
        user = self.context["request"].user

        user.set_password(
            self.validated_data["new_password"]
        )

        user.save(update_fields=["password"])

        return user


# Study note input

class StudyInputSerializer(serializers.Serializer):
    note = serializers.CharField(
        min_length=1,
        max_length=10000,
        trim_whitespace=True,
    )


# Quiz question representation
# Correct answers are intentionally excluded.

class QuizQuestionSerializer(serializers.Serializer):
    question = serializers.CharField()

    options = serializers.ListField(
        child=serializers.CharField(),
    )


# Study note detail

class StudyNoteSerializer(serializers.ModelSerializer):
    questions = QuizQuestionSerializer(
        many=True,
        read_only=True,
    )

    is_quiz_completed = serializers.BooleanField(
        read_only=True,
    )

    quiz_results = serializers.SerializerMethodField()

    class Meta:
        model = StudyNote

        fields = [
            "id",
            "note",
            "explanation",
            "topic",
            "questions",
            "quiz_results",
            "score",
            "is_quiz_completed",
            "quiz_submitted_at",
            "created_at",
        ]

        read_only_fields = fields

    def get_quiz_results(self, obj):
        if obj.score is None:
            return None

        return obj.quiz_results


# Lightweight study history

class StudyHistorySerializer(serializers.ModelSerializer):
    preview = serializers.SerializerMethodField()

    is_quiz_completed = serializers.BooleanField(
        read_only=True,
    )

    class Meta:
        model = StudyNote

        fields = [
            "id",
            "topic",
            "preview",
            "score",
            "is_quiz_completed",
            "created_at",
        ]

        read_only_fields = fields

    def get_preview(self, obj):
        text = obj.note.strip()

        if len(text) <= 120:
            return text

        return text[:120] + "..."


# Quiz submission

class QuizSubmitSerializer(serializers.Serializer):
    note_id = serializers.IntegerField(
        min_value=1,
    )

    answers = serializers.DictField(
        child=serializers.IntegerField(
            min_value=0,
            max_value=3,
        ),
        allow_empty=False,
    )

    def validate_answers(self, value):
        for key in value:
            if not key.isascii() or not key.isdigit():
                raise serializers.ValidationError(
                    "Invalid question index."
                )

            if str(int(key)) != key:
                raise serializers.ValidationError(
                    "Invalid question index format."
                )

        return value


# Completed quiz representation

class QuizResultSerializer(serializers.ModelSerializer):
    is_quiz_completed = serializers.BooleanField(
        read_only=True,
    )

    class Meta:
        model = StudyNote

        fields = [
            "id",
            "score",
            "quiz_results",
            "is_quiz_completed",
            "quiz_submitted_at",
        ]

        read_only_fields = fields


# Study material upload

class StudyFileUploadSerializer(serializers.Serializer):
    file = serializers.FileField(
        allow_empty_file=False,
        max_length=255,
        write_only=True,
    )

    def validate_file(self, value):
        from .file_extractor import (
            validate_file,
            FileExtractionError,
        )

        try:
            validate_file(value)

        except FileExtractionError as exc:
            raise serializers.ValidationError(
                str(exc)
            ) from exc

        return value
