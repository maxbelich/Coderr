from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .test_orders_list import create_order

User = get_user_model()


class OrderCountTestBase(APITestCase):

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
        self.create_test_orders()

    def create_test_orders(self):
        for _ in range(3):
            create_order(self.customer, self.business, status_value='in_progress')
        for _ in range(2):
            create_order(self.customer, self.business, status_value='completed')
        create_order(self.customer, self.business, status_value='cancelled')
        create_order(self.customer, self.other_business, status_value='in_progress')
        create_order(self.customer, self.other_business, status_value='completed')


class OrderCountTest(OrderCountTestBase):

    def test_order_count_as_business(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('order-count', kwargs={'business_user_id': self.business.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {'order_count': 3})

    def test_order_count_as_customer(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        url = reverse('order-count', kwargs={'business_user_id': self.business.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {'order_count': 3})

    def test_order_count_no_orders(self):
        self.no_orders_business = User.objects.create_user(
            username='other_dev_no', email='other_dev_no@mail.de',
            password='pw123', type='business',
        )
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('order-count', kwargs={'business_user_id': self.no_orders_business.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {'order_count': 0})

    def test_order_count_unauthenticated(self):
        url = reverse('order-count', kwargs={'business_user_id': self.business.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_order_count_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('order-count', kwargs={'business_user_id': 9999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_order_count_for_customer_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('order-count', kwargs={'business_user_id': self.customer.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
