from django.shortcuts import get_object_or_404
from rest_framework import serializers

from offers_app.models import OfferDetail
from orders_app.models import Order


class OrderSerializer(serializers.ModelSerializer):
    price = serializers.DecimalField(max_digits=10, decimal_places=2, coerce_to_string=False)

    class Meta:
        model = Order
        fields = ['id', 'customer_user', 'business_user', 'title',
                  'revisions', 'delivery_time_in_days', 'price',
                  'features', 'offer_type', 'status',
                  'created_at', 'updated_at',]


class OrderCreateSerializer(serializers.Serializer):
    offer_detail_id = serializers.IntegerField()

    def create(self, validated_data):
        detail_id = validated_data['offer_detail_id']
        detail = get_object_or_404(OfferDetail, pk=detail_id)
        return Order.objects.create(
            customer_user=validated_data['customer_user'],
            business_user=detail.offer.user,
            title=detail.title,
            revisions=detail.revisions,
            delivery_time_in_days=detail.delivery_time_in_days,
            price=detail.price,
            features=detail.features,
            offer_type=detail.offer_type,
        )

    def to_representation(self, instance):
        return OrderSerializer(instance).data


class OrderUpdateSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = Order
        fields = ['status']

    def to_representation(self, instance):
        return OrderSerializer(instance).data