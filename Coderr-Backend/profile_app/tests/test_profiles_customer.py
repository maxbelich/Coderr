from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

User = get_user_model()


class CustomerProfileListTest(APITestCase):

    EXPECTED_KEYS = {'user', 'username', 'first_name', 'last_name',
                     'file', 'uploaded_at', 'type',}

    def setUp(self):
        self.customer_user = User.objects.create_user(
            username='testCustomerUser',
            email='testCustomer@mail.de',
            password='testPassword123',
            type='customer',
            )
        self.business_user = User.objects.create_user(
            username='testBusinessUser',
            email='testBusiness@mail.de',
            password='testPassword123',
            type='business',
            )
        self.token = Token.objects.create(user=self.business_user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
        self.url = reverse('customer-profiles')

    def test_customer_profiles_list_get(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        profile = response.data[0]
        self.assertEqual(set(profile.keys()), self.EXPECTED_KEYS)
        self.assertEqual(profile['user'], self.customer_user.id)
        self.assertEqual(profile['type'], 'customer')

    def test_customer_profiles_empty_fields(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        empty_fields = ('first_name', 'last_name',)
        for field in empty_fields:
            self.assertEqual(response.data[0][field], '')

    def test_customer_profiles_unauthenticated(self):
        self.client.credentials()
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
