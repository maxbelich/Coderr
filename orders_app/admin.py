from django.contrib import admin

from .models import Order


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    """Admin configuration for Order records."""

    list_display = (
        'id', 'title', 'customer_user',
        'business_user', 'created_at', 'updated_at',
    )
    list_filter = ('status', 'offer_type', 'price')
    search_fields = (
        'title',
        'customer_user__username',
        'business_user__username',
    )
    ordering = ('-created_at',)

