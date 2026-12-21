from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .test_orders_list import ORDER_KEYS, create_order

User = get_user_model()


class OrderUpdateTest(APITestCase):

    def setUp(self):
        self.customer = User.objects.create_user(
            username='buyer', email='buyer@mail.de',
            password='pw123', type='customer',
        )
        self.business = User.objects.create_user(
            username='designer', email='designer@mail.de',
            password='pw123', type='business',
        )
        self.other_business = User.objects.create_user(
            username='other_dev', email='other_dev@mail.de',
            password='pw123', type='business',
        )
        self.customer_token = Token.objects.create(user=self.customer)
        self.business_token = Token.objects.create(user=self.business)
        self.other_business_token = Token.objects.create(user=self.other_business)
        self.order = create_order(self.customer, self.business)
        self.url = reverse('order-detail', kwargs={'pk': self.order.pk})

    def test_update_order_status_as_business(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        response = self.client.patch(self.url, {'status': 'completed'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data.keys()), ORDER_KEYS)
        self.assertEqual(response.data['status'], 'completed')
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'completed')

    def test_update_order_readonly_fields_unchanged(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        payload = {'status': 'completed', 'price': 9999, 'title': 'Hacked'}
        response = self.client.patch(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'completed')
        self.assertEqual(self.order.price, 150)
        self.assertEqual(self.order.title, 'Logo Design')

    def test_update_order_invalid_status(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        response = self.client.patch(self.url, {'status': 'pending'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'in_progress')

    def test_update_order_unauthenticated(self):
        response = self.client.patch(self.url, {'status': 'cancelled'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'in_progress')


    def test_update_order_as_customer_forbidden(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        response = self.client.patch(self.url, {'status': 'cancelled'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'in_progress')

    def test_update_order_as_other_business_forbidden(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.other_business_token.key}')
        response = self.client.patch(self.url, {'status': 'completed'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'in_progress')

    def test_update_order_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('order-detail', kwargs={'pk': 9999})
        response = self.client.patch(url, {'status': 'completed'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'in_progress')