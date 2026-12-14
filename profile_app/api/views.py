from django.contrib.auth import get_user_model
from rest_framework.generics import RetrieveUpdateAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated

from .serializers import (ProfileDetailSerializer, BusinessProfileListSerializer,
                         CustomerProfileListSerializer)
from .permissions import IsProfileOwner

User = get_user_model()


class ProfileDetailView(RetrieveUpdateAPIView):
    queryset = User.objects.all()
    serializer_class = ProfileDetailSerializer
    permission_classes = [IsAuthenticated, IsProfileOwner]


class BusinessProfileListView(ListAPIView):
    queryset = User.objects.filter(type='business')
    serializer_class = BusinessProfileListSerializer


class CustomerProfileListView(ListAPIView):
    queryset = User.objects.filter(type='customer')
    serializer_class = CustomerProfileListSerializer