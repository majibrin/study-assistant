from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User, UserProfile, StudyNote


admin.site.register(User, UserAdmin)
admin.site.register(UserProfile)
admin.site.register(StudyNote)
