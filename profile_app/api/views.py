from django.contrib.auth import get_user_model
from rest_framework.generics import RetrieveAPIView

from .serializers import ProfileDetailSerializer

User = get_user_model()


class ProfileDetailView(RetrieveAPIView):
    queryset = User.objects.all()
    serializer_class = ProfileDetailSerializer