from rest_framework.generics import ListCreateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from offers_app.models import Offer
from .permissions import IsBusinessUser
from .serializers import OfferCreateSerializer


class OfferListCreateView(ListCreateAPIView):
    queryset = Offer.objects.all()
    serializer_class = OfferCreateSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated(), IsBusinessUser()]
        return [AllowAny()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)