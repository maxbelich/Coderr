from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

User = get_user_model()


class LoginTest(APITestCase):

    def setUp(self):
        self.url = reverse('login')
        self.user = User.objects.create_user(
            username='testUser',
            email='test@mail.de',
            password='testPassword123',
            type='customer',
        )
        self.valid_data = {
            'username': 'testUser',
            'password': 'testPassword123',
        }

    def test_login_success(self):
        response = self.client.post(self.url, self.valid_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        expected_keys = {'token', 'username', 'email', 'user_id'}
        self.assertEqual(set(response.data.keys()), expected_keys)
        self.assertEqual(response.data['user_id'], self.user.id)
        token_exists = Token.objects.filter(user=self.user,
                             key=response.data['token']
                             ).exists()
        self.assertTrue(token_exists)

    def test_login_returns_same_token(self):
        first_response = self.client.post(self.url, self.valid_data, format='json')
        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        second_response = self.client.post(self.url, self.valid_data, format='json')
        self.assertEqual(second_response.status_code, status.HTTP_200_OK)
        self.assertEqual(first_response.data['token'], second_response.data['token'])
        self.assertEqual(Token.objects.filter(user=self.user).count(), 1)
    
    def test_login_wrong_password(self):
        data = self.valid_data.copy()
        data['password'] = 'wrongPassword'
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_nonexistent_user(self):
        data = self.valid_data.copy()
        data['username'] = 'unknownUser'
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_missing_fields(self):
        response = self.client.post(self.url, {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
