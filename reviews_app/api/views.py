from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from rest_framework.exceptions import PermissionDenied
from rest_framework.generics import (
    ListCreateAPIView,
    RetrieveUpdateDestroyAPIView,
)
from rest_framework.permissions import IsAuthenticated

from reviews_app.models import Review
from .permissions import IsCustomerUser, IsReviewOwner
from .serializers import ReviewSerializer, ReviewUpdateSerializer


class ReviewListCreateView(ListCreateAPIView):
    """List reviews with filtering/ordering or create a review as customer."""

    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['business_user_id', 'reviewer_id']
    ordering_fields = ['updated_at', 'rating']
    ordering = ['-updated_at']

    def get_permissions(self):
        """Restrict review creation to customers; allow authenticated reads."""
        if self.request.method == 'POST':
            return [IsAuthenticated(), IsCustomerUser()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        """Enforce one review per customer-business pair and save reviewer."""
        business_user = serializer.validated_data['business_user']
        already_exists = Review.objects.filter(
            business_user=business_user,
            reviewer=self.request.user,
        ).exists()
        if already_exists:
            raise PermissionDenied()
        serializer.save(reviewer=self.request.user)


class ReviewDetailView(RetrieveUpdateDestroyAPIView):
    """Allow the review author to update or delete their own review."""

    queryset = Review.objects.all()
    serializer_class = ReviewUpdateSerializer
    permission_classes = [IsAuthenticated, IsReviewOwner]
    http_method_names = ['patch', 'delete', 'options', 'head']
