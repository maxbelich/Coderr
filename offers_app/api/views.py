from django.db.models import Min
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from rest_framework.generics import ListCreateAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from offers_app.models import Offer, OfferDetail
from .filters import OfferFilter
from .pagination import OfferPagination
from .permissions import IsBusinessUser
from .serializers import (OfferCreateSerializer, OfferListSerializer,
                          OfferDetailSerializer, OfferRetrieveSerializer)


class OfferListCreateView(ListCreateAPIView):
    queryset = Offer.objects.annotate(min_price=Min('details__price'),
                                      min_delivery_time=Min('details__delivery_time_in_days'))
    pagination_class = OfferPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = OfferFilter
    search_fields = ['title', 'description']
    ordering_fields = ['updated_at', 'min_price']
    ordering = ['-updated_at']

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated(), IsBusinessUser()]
        return [AllowAny()]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return OfferCreateSerializer
        return OfferListSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class OfferDetailRetrieveView(RetrieveAPIView):
    queryset = OfferDetail.objects.all()
    serializer_class = OfferDetailSerializer


class OfferDetailView(RetrieveAPIView):
    queryset = Offer.objects.annotate(min_price=Min('details__price'),
                                      min_delivery_time=Min('details__delivery_time_in_days'))
    serializer_class = OfferRetrieveSerializer