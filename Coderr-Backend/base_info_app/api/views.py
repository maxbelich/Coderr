from django.contrib.auth import get_user_model
from django.db.models import Avg
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from offers_app.models import Offer
from reviews_app.models import Review

User = get_user_model()


class BaseInfoView(APIView):
    """Return public platform-wide statistics for the landing page."""

    permission_classes = [AllowAny]

    def get(self, request):
        """Aggregate review, rating, business profile, and offer metrics."""
        avg_rating = Review.objects.aggregate(avg=Avg('rating'))['avg']
        return Response({
            'review_count': Review.objects.count(),
            'average_rating': round(avg_rating or 0.0, 1),
            'business_profile_count': User.objects.filter(
                type='business'
            ).count(),
            'offer_count': Offer.objects.count(),
        })
