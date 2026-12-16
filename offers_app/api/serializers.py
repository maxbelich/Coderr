from django.contrib.auth import get_user_model
from rest_framework import serializers

from offers_app.models import Offer, OfferDetail, OFFER_TYPE_CHOICES

User = get_user_model()


class OfferDetailSerializer(serializers.ModelSerializer):
    price = serializers.DecimalField(max_digits=10,
                                     decimal_places=2,
                                     coerce_to_string=False)

    class Meta:
        model = OfferDetail
        fields = ['id', 'title', 'revisions',
                  'delivery_time_in_days', 'price',
                  'features', 'offer_type']


class OfferCreateSerializer(serializers.ModelSerializer):
    details = OfferDetailSerializer(many=True)

    class Meta:
        model = Offer
        fields = ['id', 'title', 'image',
                  'description', 'details']

    def validate_details(self, data):
        if len(data) != 3:
            raise serializers.ValidationError(
                'An offer must contain exactly 3 details.'
            )
        offer_types = {detail['offer_type'] for detail in data}
        if offer_types != {'basic', 'standard', 'premium'}:
            raise serializers.ValidationError(
                'Details must include basic, standard, and premium.'
            )
        return data

    def create(self, validated_data):
        details_data = validated_data.pop('details')
        offer = Offer.objects.create(**validated_data)
        for detail_data in details_data:
            OfferDetail.objects.create(offer=offer, **detail_data)
        return offer


class OfferDetailLinkSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = OfferDetail
        fields = ['id', 'url']

    def get_url(self, obj):
        return f'/offerdetails/{obj.id}/'


class OfferUserDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'username']


class OfferRetrieveSerializer(serializers.ModelSerializer):
    details = OfferDetailLinkSerializer(many=True, read_only=True)
    min_price = serializers.DecimalField(max_digits=10, decimal_places=2,
                                        coerce_to_string=False, read_only=True)
    min_delivery_time = serializers.IntegerField(read_only=True)

    class Meta:
        model = Offer
        fields = ['id', 'user', 'title', 'image', 'description',
                  'created_at', 'updated_at', 'details', 'min_price',
                  'min_delivery_time',]


class OfferListSerializer(OfferRetrieveSerializer):
    user_details = OfferUserDetailsSerializer(source='user', read_only=True)

    class Meta(OfferRetrieveSerializer.Meta):
        fields = OfferRetrieveSerializer.Meta.fields + ['user_details']


class OfferDetailUpdateSerializer(OfferDetailSerializer):
    price = serializers.DecimalField(
        max_digits=10, decimal_places=2,
        coerce_to_string=False, required=False,
    )
    offer_type = serializers.ChoiceField(
        choices=OFFER_TYPE_CHOICES, required=True,
    )

    class Meta(OfferDetailSerializer.Meta):
        extra_kwargs = {
            'title': {'required': False},
            'revisions': {'required': False},
            'delivery_time_in_days': {'required': False},
            'features': {'required': False},
        }


class OfferUpdateSerializer(serializers.ModelSerializer):
    details = OfferDetailUpdateSerializer(many=True, required=False)

    class Meta:
        model = Offer
        fields = ['id', 'title', 'image', 'description', 'details']

    def update(self, instance, validated_data):
        details_data = validated_data.pop('details', None)
        instance = super().update(instance, validated_data)
        if details_data:
            self._update_details(instance, details_data)
        return instance

    def _update_details(self, instance, details_data):
        for detail_data in details_data:
            offer_type = detail_data.pop('offer_type')
            detail = instance.details.filter(offer_type=offer_type).first()
            if not detail:
                raise serializers.ValidationError(
                    {'details': f'Detail with offer_type "{offer_type}" not found.'}
                )
            for attr, value in detail_data.items():
                setattr(detail, attr, value)
            detail.save()

    def validate_details(self, value):
        for detail in value:
            if 'offer_type' not in detail:
                raise serializers.ValidationError(
                    'Each detail must include an offer_type.'
                )
        return value