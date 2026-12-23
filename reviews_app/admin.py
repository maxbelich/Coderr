from django.contrib import admin

from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """Admin configuration for Review records."""

    list_display = (
        'id', 'business_user', 'reviewer',
        'rating', 'created_at', 'updated_at',
    )
    list_filter = ('reviewer', 'business_user', 'rating', 'created_at')
    search_fields = ('business_user__username', 'reviewer__username')
    ordering = ('-updated_at',)

