from rest_framework import serializers

from reviews_app.models import Review


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['id', 'business_user', 'reviewer',
                  'rating', 'description', 'created_at', 'updated_at',]
        read_only_fields = ['id', 'reviewer', 'created_at', 'updated_at',]

    def validate_business_user(self, value):
        if value.type != 'business':
            raise serializers.ValidationError(
                'You can only review business users.',
            )
        return value


class ReviewUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['rating', 'description']

    def to_representation(self, instance):
        return ReviewSerializer(instance).data