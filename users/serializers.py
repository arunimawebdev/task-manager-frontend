# users/serializers.py
from django.contrib.auth.models import User
from rest_framework import serializers
from django.contrib.auth import authenticate


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user
class LoginSerializer(serializers.Serializer):
    username_or_email = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user_input = data.get("username_or_email")
        password = data.get("password")

        # Check if email or username
        try:
            user = User.objects.get(email=user_input)
            username = user.username
        except User.DoesNotExist:
            username = user_input

        user = authenticate(username=username, password=password)

        if not user:
            raise serializers.ValidationError("Invalid username/email or password")

        data["user"] = user
        return data