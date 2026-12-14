from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class ProfileDetailSerializer(serializers.ModelSerializer):
    user = serializers.IntegerField(source='id', read_only=True)

    class Meta:
        model = User
        fields = ['user', 'username', 'first_name', 'last_name',
                  'file', 'location', 'tel', 'description',
                  'working_hours', 'type', 'email', 'created_at',]
        
        read_only_fields = ['user', 'username', 'type', 'created_at']


class BusinessProfileListSerializer(serializers.ModelSerializer):
    user = serializers.IntegerField(source='id', read_only=True)
    
    class Meta:
        model = User
        fields = ['user', 'username', 'first_name', 'last_name',
                  'file', 'location', 'tel', 'description',
                  'working_hours', 'type',]


class CustomerProfileListSerializer(serializers.ModelSerializer):
    user = serializers.IntegerField(source='id', read_only=True)
    uploaded_at = serializers.DateTimeField(source='created_at',
                                            read_only=True)
    
    class Meta:
        model = User
        fields = ['user', 'username', 'first_name', 'last_name',
                  'file', 'uploaded_at', 'type',]