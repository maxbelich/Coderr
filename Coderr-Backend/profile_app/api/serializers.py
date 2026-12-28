from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class ProfileDetailSerializer(serializers.ModelSerializer):
    """Serialize full profile details for retrieve and partial update views."""

    user = serializers.IntegerField(source='id', read_only=True)

    class Meta:
        model = User
        fields = [
            'user', 'username', 'first_name', 'last_name',
            'file', 'location', 'tel', 'description',
            'working_hours', 'type', 'email', 'created_at',
        ]
        read_only_fields = ['user', 'username', 'type', 'created_at']


class BusinessProfileListSerializer(serializers.ModelSerializer):
    """Serialize business user profiles for the business list endpoint."""

    user = serializers.IntegerField(source='id', read_only=True)

    class Meta:
        model = User
        fields = [
            'user', 'username', 'first_name', 'last_name',
            'file', 'location', 'tel', 'description',
            'working_hours', 'type',
        ]


class CustomerProfileListSerializer(serializers.ModelSerializer):
    """Serialize customer user profiles for the customer list endpoint."""

    user = serializers.IntegerField(source='id', read_only=True)
    uploaded_at = serializers.DateTimeField(
        source='created_at',
        read_only=True,
    )

    class Meta:
        model = User
        fields = [
            'user', 'username', 'first_name', 'last_name',
            'file', 'uploaded_at', 'type',
        ]
