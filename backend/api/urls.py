from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views
from . import admin_views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('change-password/', views.change_password, name='change_password'),
    path('explain/', views.explain_note, name='explain'),
    path('quiz/submit/', views.submit_quiz, name='submit_quiz'),
    path('saved/', views.get_history, name='history'),
    path('clear/', views.clear_history, name='clear'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('stats/', views.user_stats, name='stats'),
    path('profile/update/', views.update_profile, name='update_profile'),
    path('admin/bootstrap/', admin_views.bootstrap_admin, name='bootstrap_admin'),
    path('admin/analytics/', admin_views.admin_analytics, name='admin_analytics'),
]
