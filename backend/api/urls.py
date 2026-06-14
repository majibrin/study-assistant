from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('explain/', views.explain_note, name='explain'),
    path('quiz/submit/', views.submit_quiz, name='submit_quiz'),
    path('saved/', views.get_history, name='history'),
    path('clear/', views.clear_history, name='clear'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('stats/', views.user_stats, name='stats'),
    path('profile/update/', views.update_profile, name='update_profile'),
]
