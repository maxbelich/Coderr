from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers


User = get_user_model()


class RegistrationSerializer(serializers.ModelSerializer):
    """Validate registration payload and create a new CustomUser."""

    repeated_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'repeated_password',
            'type',
        ]
        extra_kwargs = {
            'password': {'write_only': True},
            'type': {'required': True},
        }

    def validate(self, data):
        """Ensure password and repeated_password match."""
        if data['password'] != data['repeated_password']:
            raise serializers.ValidationError(
                {'repeated_password': 'Passwords do not match.'}
            )
        return data

    def create(self, validated_data):
        """Create and return a user with a hashed password."""
        validated_data.pop('repeated_password')
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    """Validate username and password credentials for token login."""

    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        """Authenticate credentials and attach the matched user."""
        user = authenticate(
            username=data['username'],
            password=data['password'],
        )
        if not user:
            raise serializers.ValidationError(
                {'detail': 'Invalid credentials.'}
            )
        data['user'] = user
        return data
