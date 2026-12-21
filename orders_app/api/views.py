from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework.generics import ListCreateAPIView, UpdateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from orders_app.models import Order
from .permissions import IsCustomerUser, IsOrderBusinessUser
from .serializers import OrderCreateSerializer, OrderSerializer, OrderUpdateSerializer

User = get_user_model()


class OrderListCreateView(ListCreateAPIView):
    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated(), IsCustomerUser()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return OrderCreateSerializer
        return OrderSerializer

    def get_queryset(self):
        user = self.request.user
        return Order.objects.filter(
            Q(customer_user=user) | Q(business_user=user)
        )

    def perform_create(self, serializer):
        serializer.save(customer_user=self.request.user)


class OrderUpdateView(UpdateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderUpdateSerializer
    permission_classes = [IsAuthenticated, IsOrderBusinessUser]
    http_method_names = ['patch', 'options', 'head']


class OrderCountView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, business_user_id):
        business_user = get_object_or_404(User, pk=business_user_id, type='business')
        count = Order.objects.filter(business_user=business_user,
                                     status='in_progress').count()
        return Response({'order_count': count})


class CompletedOrderCountView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, business_user_id):
        business_user = get_object_or_404(User, pk=business_user_id, type='business')
        count = Order.objects.filter(business_user=business_user,
                                     status='completed').count()
        return Response({'completed_order_count': count})