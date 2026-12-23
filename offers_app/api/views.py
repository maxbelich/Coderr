from django.db.models import Min
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from rest_framework.generics import (
    ListCreateAPIView,
    RetrieveAPIView,
    RetrieveUpdateDestroyAPIView,
)
from rest_framework.permissions import AllowAny, IsAuthenticated

from offers_app.models import Offer, OfferDetail
from .filters import OfferFilter
from .pagination import OfferPagination
from .permissions import IsBusinessUser, IsOfferOwner
from .serializers import (
    OfferCreateSerializer,
    OfferDetailSerializer,
    OfferListSerializer,
    OfferRetrieveSerializer,
    OfferUpdateSerializer,
)


class OfferListCreateView(ListCreateAPIView):
    """List offers publicly with filtering/pagination or create as business."""

    queryset = Offer.objects.annotate(
        min_price=Min('details__price'),
        min_delivery_time=Min('details__delivery_time_in_days'),
    )
    pagination_class = OfferPagination
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_class = OfferFilter
    search_fields = ['title', 'description']
    ordering_fields = ['updated_at', 'min_price']
    ordering = ['-updated_at']

    def get_permissions(self):
        """Require business auth for creation; allow public listing."""
        if self.request.method == 'POST':
            return [IsAuthenticated(), IsBusinessUser()]
        return [AllowAny()]

    def get_serializer_class(self):
        """Use the create serializer for POST and list serializer for GET."""
        if self.request.method == 'POST':
            return OfferCreateSerializer
        return OfferListSerializer

    def perform_create(self, serializer):
        """Assign the authenticated user as the offer creator."""
        serializer.save(user=self.request.user)


class OfferDetailRetrieveView(RetrieveAPIView):
    """Retrieve a single OfferDetail pricing tier by ID."""

    queryset = OfferDetail.objects.all()
    serializer_class = OfferDetailSerializer


class OfferDetailView(RetrieveUpdateDestroyAPIView):
    """Retrieve any Offer or allow its creator to update or delete it."""

    queryset = Offer.objects.annotate(
        min_price=Min('details__price'),
        min_delivery_time=Min('details__delivery_time_in_days'),
    )
    permission_classes = [IsAuthenticated, IsOfferOwner]

    def get_serializer_class(self):
        """Use update serializer for writes and retrieve serializer for GET."""
        if self.request.method in ('PATCH', 'PUT'):
            return OfferUpdateSerializer
        return OfferRetrieveSerializer
