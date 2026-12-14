from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

User = get_user_model()


class BusinessProfileListTest(APITestCase):

    EXPECTED_KEYS = {'user', 'username', 'first_name', 'last_name',
                     'file', 'location', 'tel', 'description', 
                     'working_hours', 'type',}

    def setUp(self):
        self.customer_user = User.objects.create_user(
            username='testCustomerUser',
            email='testCustomer@mail.de',
            password='testPassword123',
            type='customer',
            )
        self.token = Token.objects.create(user=self.customer_user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
        self.business_user = User.objects.create_user(
            username='testBusinessUser',
            email='testBusiness@mail.de',
            password='testPassword123',
            type='business',
            )
        self.url = reverse('business-profiles')

    def test_business_profiles_list_get(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        profile = response.data[0]
        self.assertEqual(set(profile.keys()), self.EXPECTED_KEYS)
        self.assertEqual(profile['user'], self.business_user.id)
        self.assertEqual(profile['type'], 'business')

    def test_business_profiles_empty_fields(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        empty_fields = ('first_name', 'last_name', 'location',
                        'tel', 'description', 'working_hours',)
        for field in empty_fields:
            self.assertEqual(response.data[0][field], '')

    def test_business_profiles_unauthenticated(self):
        self.client.credentials()
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
