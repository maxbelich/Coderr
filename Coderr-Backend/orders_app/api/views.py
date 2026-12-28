from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework.generics import ListCreateAPIView, UpdateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from orders_app.models import Order
from .permissions import IsCustomerUser, IsOrderBusinessUser
from .serializers import (
    OrderCreateSerializer,
    OrderSerializer,
    OrderUpdateSerializer,
)

User = get_user_model()


class OrderListCreateView(ListCreateAPIView):
    """List the user's orders or allow customers to place a new order."""

    def get_permissions(self):
        """Restrict order creation to customers; allow authenticated reads."""
        if self.request.method == 'POST':
            return [IsAuthenticated(), IsCustomerUser()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        """Use the create serializer for POST and list serializer for GET."""
        if self.request.method == 'POST':
            return OrderCreateSerializer
        return OrderSerializer

    def get_queryset(self):
        """Return orders where request.user is customer or business."""
        user = self.request.user
        return Order.objects.filter(
            Q(customer_user=user) | Q(business_user=user)
        )

    def perform_create(self, serializer):
        """Assign the authenticated user as customer_user on creation."""
        serializer.save(customer_user=self.request.user)


class OrderUpdateView(UpdateAPIView):
    """Allow the assigned business user to update an order's status."""

    queryset = Order.objects.all()
    serializer_class = OrderUpdateSerializer
    permission_classes = [IsAuthenticated, IsOrderBusinessUser]
    http_method_names = ['patch', 'options', 'head']


class OrderCountView(APIView):
    """Return the count of in-progress orders for a business user."""

    permission_classes = [IsAuthenticated]

    def get(self, request, business_user_id):
        """Count active in-progress orders for the given business user ID."""
        business_user = get_object_or_404(
            User, pk=business_user_id, type='business',
        )
        count = Order.objects.filter(
            business_user=business_user,
            status='in_progress',
        ).count()
        return Response({'order_count': count})


class CompletedOrderCountView(APIView):
    """Return the count of completed orders for a business user."""

    permission_classes = [IsAuthenticated]

    def get(self, request, business_user_id):
        """Count completed orders for the given business user ID."""
        business_user = get_object_or_404(
            User, pk=business_user_id, type='business',
        )
        count = Order.objects.filter(
            business_user=business_user,
            status='completed',
        ).count()
        return Response({'completed_order_count': count})
