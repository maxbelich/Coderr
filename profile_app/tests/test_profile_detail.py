from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

User = get_user_model()


class ProfileTest(APITestCase):

    EXPECTED_KEYS = {'user', 'username', 'first_name', 'last_name',
                     'file', 'location', 'tel', 'description', 
                     'working_hours', 'type', 'email', 'created_at',}

    def setUp(self):
        self.user = User.objects.create_user(
            username='testUser',
            email='test@mail.de',
            password='testPassword123',
            type='customer',
            )
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
        self.url = reverse('profile-detail', kwargs={'pk': self.user.id})

    def test_self_profile_get(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data.keys()), self.EXPECTED_KEYS)
        self.assertEqual(response.data['user'], self.user.id)
        self.assertEqual(response.data['username'], self.user.username)
        self.assertEqual(response.data['email'], self.user.email)
        self.assertEqual(response.data['type'], self.user.type)

    def test_other_profile_get(self):
        other_user = User.objects.create_user(
            username='testBusinessUser',
            email='testBusiness@mail.de',
            password='testPassword123',
            type='business',
            )
        url = reverse('profile-detail', kwargs={'pk': other_user.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user'], other_user.id)
        self.assertEqual(response.data['type'], 'business')

    def test_empty_fields_return_empty_string_get(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        empty_fields = ('first_name', 'last_name','location',
                        'tel','description', 'working_hours',)
        for field in empty_fields:
            self.assertEqual(response.data[field], '')

    def test_profile_get_unauthenticated(self):
        self.client.credentials()
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_get_not_found(self):
        url = reverse('profile-detail', kwargs={'pk': 9999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
