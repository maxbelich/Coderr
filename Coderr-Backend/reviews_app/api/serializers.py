from rest_framework import serializers

from reviews_app.models import Review


class ReviewSerializer(serializers.ModelSerializer):
    """Serialize Review objects and validate the reviewed business user."""

    class Meta:
        model = Review
        fields = [
            'id', 'business_user', 'reviewer',
            'rating', 'description', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'reviewer', 'created_at', 'updated_at']

    def validate_business_user(self, value):
        """Ensure reviews can only target accounts of type 'business'."""
        if value.type != 'business':
            raise serializers.ValidationError(
                'You can only review business users.',
            )
        return value


class ReviewUpdateSerializer(serializers.ModelSerializer):
    """Allow updating only rating and description on an existing Review."""

    class Meta:
        model = Review
        fields = ['rating', 'description']

    def to_representation(self, instance):
        """Return the full ReviewSerializer representation after update."""
        return ReviewSerializer(instance).data
