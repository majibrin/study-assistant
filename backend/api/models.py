from django.conf import settings
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.validators import (
    RegexValidator,
    MinValueValidator,
    MaxValueValidator,
)
from django.db import models
from django.db.models.functions import Lower
from django.utils import timezone


# Custom user manager

class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(
        self,
        username,
        email,
        password,
        **extra_fields,
    ):
        if not username or not username.strip():
            raise ValueError("Username is required.")

        if not email or not email.strip():
            raise ValueError("Email address is required.")

        if not password:
            raise ValueError("Password is required.")

        username = self.model.normalize_username(
            username.strip()
        )

        email = self.normalize_email(
            email.strip()
        ).lower()

        for field in ("first_name", "last_name"):
            value = extra_fields.get(field, "").strip()

            if not value:
                raise ValueError(
                    f"{field.replace('_', ' ').capitalize()} is required."
                )

            extra_fields[field] = value

        phone = extra_fields.get("phone_number")

        if phone:
            phone = phone.strip()

            if phone:
                phone_validator(phone)

        extra_fields["phone_number"] = phone or None

        user = self.model(
            username=username,
            email=email,
            **extra_fields,
        )

        user.set_password(password)
        user.save(using=self._db)

        return user

    def create_user(
        self,
        username,
        email,
        password=None,
        **extra_fields,
    ):
        extra_fields["role"] = self.model.Role.STUDENT
        extra_fields["is_staff"] = False
        extra_fields["is_superuser"] = False
        extra_fields["is_email_verified"] = False
        extra_fields["is_phone_verified"] = False

        extra_fields.setdefault("is_active", True)

        return self._create_user(
            username,
            email,
            password,
            **extra_fields,
        )

    def create_superuser(
        self,
        username,
        email,
        password=None,
        **extra_fields,
    ):
        extra_fields.setdefault(
            "role",
            self.model.Role.ADMIN,
        )

        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields["is_staff"] is not True:
            raise ValueError(
                "Superuser must have is_staff=True."
            )

        if extra_fields["is_superuser"] is not True:
            raise ValueError(
                "Superuser must have is_superuser=True."
            )

        if extra_fields["role"] != self.model.Role.ADMIN:
            raise ValueError(
                "Superuser must have the ADMIN role."
            )

        return self._create_user(
            username,
            email,
            password,
            **extra_fields,
        )


# Phone number validation

phone_validator = RegexValidator(
    regex=r"\A\+[1-9][0-9]{7,14}\Z",
    message=(
        "Enter a valid international phone number, "
        "for example +2348012345678."
    ),
)


# Custom user model

class User(AbstractUser):

    class Role(models.TextChoices):
        STUDENT = "student", "Student"
        ADMIN = "admin", "Administrator"

    first_name = models.CharField(
        max_length=150,
    )

    last_name = models.CharField(
        max_length=150,
    )

    email = models.EmailField(
        unique=True,
    )

    phone_number = models.CharField(
        max_length=16,
        unique=True,
        null=True,
        blank=True,
        default=None,
        validators=[phone_validator],
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT,
        db_index=True,
    )

    is_email_verified = models.BooleanField(
        default=False,
    )

    is_phone_verified = models.BooleanField(
        default=False,
    )

    objects = UserManager()

    USERNAME_FIELD = "username"

    REQUIRED_FIELDS = [
        "email",
        "first_name",
        "last_name",
    ]

    class Meta:
        constraints = [
            models.UniqueConstraint(
                Lower("email"),
                name="unique_user_email_ci",
            ),
            models.UniqueConstraint(
                Lower("username"),
                name="unique_user_username_ci",
            ),
        ]

    def __str__(self):
        return self.username

    @property
    def is_admin(self):
        return (
            self.role == self.Role.ADMIN
            and self.is_staff
        )

    @property
    def is_student(self):
        return self.role == self.Role.STUDENT


# Academic profile

class UserProfile(models.Model):

    class Language(models.TextChoices):
        ENGLISH = "english", "English"
        PIDGIN = "pidgin", "Pidgin"
        HAUSA = "hausa", "Hausa"
        YORUBA = "yoruba", "Yoruba"
        IGBO = "igbo", "Igbo"

    class Level(models.TextChoices):
        LEVEL_100 = "100", "100 Level"
        LEVEL_200 = "200", "200 Level"
        LEVEL_300 = "300", "300 Level"
        LEVEL_400 = "400", "400 Level"
        LEVEL_500 = "500", "500 Level"
        LEVEL_600 = "600", "600 Level"

    class StudyGoal(models.TextChoices):
        PASS = "pass", "Pass Exams"
        DEEP = "deep", "Deep Understanding"
        BOTH = "both", "Both"

    class ExamFocus(models.TextChoices):
        WAEC = "waec", "WAEC"
        JAMB = "jamb", "JAMB"
        UNIVERSITY = "university", "University Exams"
        PROFESSIONAL = "professional", "Professional Certs"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )

    avatar_url = models.URLField(
        max_length=500,
        blank=True,
        default="",
    )

    university = models.CharField(
        max_length=200,
        blank=True,
        default="",
    )

    department = models.CharField(
        max_length=200,
        blank=True,
        default="",
    )

    city = models.CharField(
        max_length=200,
        blank=True,
        default="",
    )

    language = models.CharField(
        max_length=20,
        choices=Language.choices,
        default=Language.ENGLISH,
    )

    level = models.CharField(
        max_length=10,
        choices=Level.choices,
        blank=True,
        default="",
    )

    study_goal = models.CharField(
        max_length=20,
        choices=StudyGoal.choices,
        blank=True,
        default="",
    )

    exam_focus = models.CharField(
        max_length=20,
        choices=ExamFocus.choices,
        blank=True,
        default="",
    )

    topic_stats = models.JSONField(
        default=dict,
        blank=True,
    )

    topic_performance = models.JSONField(
        default=dict,
        blank=True,
    )

    streak = models.PositiveIntegerField(
        default=0,
    )

    last_study_date = models.DateField(
        null=True,
        blank=True,
    )

    total_notes = models.PositiveIntegerField(
        default=0,
    )

    last_active = models.DateTimeField(
        default=timezone.now,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return (
            f"{self.user.username} - "
            f"{self.total_notes} notes"
        )


# Study history

class StudyNote(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notes",
        null=True,
        blank=True,
    )

    note = models.TextField()

    explanation = models.TextField()

    topic = models.CharField(
        max_length=200,
        blank=True,
        default="",
    )

    questions = models.JSONField(
        default=list,
    )

    quiz_results = models.JSONField(
        null=True,
        blank=True,
    )

    score = models.IntegerField(
        null=True,
        blank=True,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ],
    )

    quiz_submitted_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["user", "-created_at"],
                name="study_user_created_idx",
            ),
        ]

        constraints = [
            models.CheckConstraint(
                condition=(
                    models.Q(score__isnull=True)
                    | models.Q(
                        score__gte=0,
                        score__lte=100,
                    )
                ),
                name="valid_study_score",
            ),
        ]

    @property
    def is_quiz_completed(self):
        return self.score is not None

    def __str__(self):
        return self.topic or self.note[:50]
