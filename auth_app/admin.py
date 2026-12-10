from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ('username',
                    'email',
                    'type',
                    'is_staff',
                    'is_active')
    
    search_fields = ('username',
                     'email',
                     'first_name',
                     'last_name')
    
    ordering = ('username',)

    fieldsets = UserAdmin.fieldsets + (
        ('Profile Info',
            {'fields': (
                'type',
                'file',
                'location',
                'tel',
                'description',
                'working_hours',
                ),
            },
        ),
    )