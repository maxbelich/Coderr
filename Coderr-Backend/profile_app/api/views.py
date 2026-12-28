from django.contrib.auth import get_user_model
from rest_framework.generics import ListAPIView, RetrieveUpdateAPIView
from rest_framework.permissions import IsAuthenticated

from .permissions import IsProfileOwner
from .serializers import (
    BusinessProfileListSerializer,
    CustomerProfileListSerializer,
    ProfileDetailSerializer,
)

User = get_user_model()


class ProfileDetailView(RetrieveUpdateAPIView):
    """Retrieve any user profile or allow the owner to update it."""

    queryset = User.objects.all()
    serializer_class = ProfileDetailSerializer
    permission_classes = [IsAuthenticated, IsProfileOwner]


class BusinessProfileListView(ListAPIView):
    """List all business user profiles."""

    queryset = User.objects.filter(type='business')
    serializer_class = BusinessProfileListSerializer


class CustomerProfileListView(ListAPIView):
    """List all customer user profiles."""

    queryset = User.objects.filter(type='customer')
    serializer_class = CustomerProfileListSerializer
