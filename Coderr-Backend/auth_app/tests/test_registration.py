from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

User = get_user_model()


class RegistrationTest(APITestCase):

    def setUp(self):
        self.url = reverse('registration')
        self.valid_data = {
            'username': 'testUser',
            'email': 'test@mail.de',
            'password': 'testPassword123',
            'repeated_password': 'testPassword123',
            'type': 'customer',
        }

    def test_registration_customer_success(self):
        response = self.client.post(self.url, self.valid_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        expected_keys = {'token', 'username', 'email', 'user_id'}
        self.assertEqual(set(response.data.keys()), expected_keys)
        user = User.objects.get(username='testUser')
        self.assertEqual(response.data['user_id'], user.id)
        self.assertEqual(user.type, 'customer')
        self.assertNotEqual(user.password, 'testPassword123')
        self.assertTrue(user.check_password('testPassword123'))
        token_exists = Token.objects.filter(user=user,
                                            key=response.data['token']
                                            ).exists()
        self.assertTrue(token_exists)

    def test_registration_business_success(self):
        data = self.valid_data.copy()
        data['type'] = 'business'
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(username='testUser')
        self.assertEqual(user.type, 'business')

    def test_registration_password_mismatch(self):
        data = self.valid_data.copy()
        data['repeated_password'] = 'otherPassword'
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(User.objects.count(), 0)

    def test_registration_duplicate_username(self):
        User.objects.create_user(username='testUser', email='other@mail.de',
                                 password='testPassword123')
        response = self.client.post(self.url, self.valid_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(User.objects.count(), 1)

    def test_registration_duplicate_email(self):
        User.objects.create_user(username='otherUser', email='test@mail.de',
                                 password='testPassword123')
        response = self.client.post(self.url, self.valid_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(User.objects.count(), 1)

    def test_registration_invalid_type(self):
        data = self.valid_data.copy()
        data['type'] = 'admin'
        response = self.client.post(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(User.objects.count(), 0)

    def test_registration_missing_fields(self):
        response = self.client.post(self.url, {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(User.objects.count(), 0)