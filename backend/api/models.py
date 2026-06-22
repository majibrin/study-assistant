from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    LANGUAGE_CHOICES = [
        ('english', 'English'),
        ('pidgin', 'Pidgin'),
        ('hausa', 'Hausa'),
        ('yoruba', 'Yoruba'),
        ('igbo', 'Igbo'),
    ]

    LEVEL_CHOICES = [
        ('100', '100 Level'),
        ('200', '200 Level'),
        ('300', '300 Level'),
        ('400', '400 Level'),
        ('500', '500 Level'),
        ('600', '600 Level'),
    ]

    GOAL_CHOICES = [
        ('pass', 'Pass Exams'),
        ('deep', 'Deep Understanding'),
        ('both', 'Both'),
    ]

    EXAM_CHOICES = [
        ('waec', 'WAEC'),
        ('jamb', 'JAMB'),
        ('university', 'University Exams'),
        ('professional', 'Professional Certs'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    avatar_url = models.URLField(max_length=500, blank=True, default='')
    university = models.CharField(max_length=200, blank=True, default='')
    department = models.CharField(max_length=200, blank=True, default='')
    city = models.CharField(max_length=200, blank=True, default='')
    language = models.CharField(max_length=20, choices=LANGUAGE_CHOICES, default='english')
    level = models.CharField(max_length=10, choices=LEVEL_CHOICES, blank=True, default='')
    study_goal = models.CharField(max_length=20, choices=GOAL_CHOICES, blank=True, default='')
    exam_focus = models.CharField(max_length=20, choices=EXAM_CHOICES, blank=True, default='')
    topic_stats = models.JSONField(default=dict)
    streak = models.IntegerField(default=0)
    last_study_date = models.DateField(null=True, blank=True)
    total_notes = models.IntegerField(default=0)
    last_active = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.total_notes} notes"


class StudyNote(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notes', null=True, blank=True)
    note = models.TextField()
    explanation = models.TextField()
    topic = models.CharField(max_length=200, blank=True, default='')
    questions = models.JSONField(default=list)
    quiz_results = models.JSONField(null=True, blank=True)
    score = models.IntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.note[:50]}"
