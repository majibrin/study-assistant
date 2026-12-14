from django.urls import path
from django.http import JsonResponse
from django.views.decorators.http import require_GET

from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    ChangePasswordView,
    PersonalInformationView,
    ProfileView,
    ProfileUpdateView,
    ExplainNoteView,
    StudyFileExtractView,
    QuizSubmitView,
    StudyHistoryView,
    StudyDetailView,
    StudyDeleteView,
    ClearHistoryView,
)

from .admin_views import AdminAnalyticsView


@require_GET
def health_check(request):
    response = JsonResponse({'status': 'ok'})
    response['Cache-Control'] = 'no-store'
    return response


urlpatterns = [
    # Health check
    path('health/', health_check, name='health_check'),

    # Authentication
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),

    # Account and profile
    path('account/', PersonalInformationView.as_view(), name='personal_information'),
    path('stats/', ProfileView.as_view(), name='stats'),
    path('profile/update/', ProfileUpdateView.as_view(), name='update_profile'),

    # Study material extraction
    path('study/extract/', StudyFileExtractView.as_view(), name='extract_file'),

    # Study and quiz
    path('explain/', ExplainNoteView.as_view(), name='explain'),
    path('quiz/submit/', QuizSubmitView.as_view(), name='submit_quiz'),

    # History
    path('saved/', StudyHistoryView.as_view(), name='history'),
    path('saved/<int:pk>/', StudyDetailView.as_view(), name='study_detail'),
    path('saved/<int:pk>/delete/', StudyDeleteView.as_view(), name='study_delete'),
    path('clear/', ClearHistoryView.as_view(), name='clear'),

    # Administration
    path('admin/analytics/', AdminAnalyticsView.as_view(), name='admin_analytics'),
]
