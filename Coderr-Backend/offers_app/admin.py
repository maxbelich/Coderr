from django.contrib import admin

from .models import Offer, OfferDetail


@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    """Admin configuration for Offer records."""

    list_display = ('id', 'title', 'user', 'created_at', 'updated_at')
    search_fields = ('title', 'description')
    ordering = ('-created_at',)


@admin.register(OfferDetail)
class OfferDetailAdmin(admin.ModelAdmin):
    """Admin configuration for OfferDetail pricing tiers."""

    list_display = (
        'id',
        'offer',
        'offer_type',
        'price',
        'delivery_time_in_days',
        'revisions',
    )
    list_filter = ('offer_type',)
    search_fields = ('title', 'offer__title')

