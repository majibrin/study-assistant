from rest_framework import serializers
from .models import StudyNote, UserProfile

class StudyNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudyNote
        fields = '__all__'

class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'username',
            'email',
            'avatar_url',
            'university',
            'department',
            'city',
            'language',
            'level',
            'study_goal',
            'exam_focus',
            'topic_stats',
            'streak',
            'last_study_date',
            'total_notes',
            'last_active',
            'created_at',
        ]
        read_only_fields = ['total_notes', 'last_active', 'created_at', 'topic_stats', 'streak', 'last_study_date']
