from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from offers_app.tests.test_offers_list import create_offer_with_details
from orders_app.models import Order
from .test_orders_list import ORDER_KEYS

User = get_user_model()


class OrderCreateTest(APITestCase):

    def setUp(self):
        self.customer = User.objects.create_user(
            username='buyer', email='buyer@mail.de',
            password='pw123', type='customer',
        )
        self.business = User.objects.create_user(
            username='designer', email='designer@mail.de',
            password='pw123', type='business',
        )
        self.customer_token = Token.objects.create(user=self.customer)
        self.business_token = Token.objects.create(user=self.business)
        self.offer = create_offer_with_details(
            self.business, 'Logo Design', 'Creative Branding', 150, 5,
        )
        self.offer_detail = self.offer.details.get(offer_type='basic')
        self.url = reverse('order-list')

    def test_create_order_as_customer(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        response = self.client.post(self.url,
                                    {'offer_detail_id': self.offer_detail.id},
                                    format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(set(response.data.keys()), ORDER_KEYS)

    def test_create_order_unauthenticated(self):
        response = self.client.post(self.url,
                                    {'offer_detail_id': self.offer_detail.id},
                                    format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(Order.objects.count(), 0)

    def test_create_order_as_business_forbidden(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        response = self.client.post(self.url,
                                    {'offer_detail_id': self.offer_detail.id},
                                    format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(Order.objects.count(), 0)

    def test_create_order_invalid_offer_detail_id(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        response = self.client.post(self.url,
                                    {},
                                    format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_order_offer_detail_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        response = self.client.post(self.url,
                                    {'offer_detail_id': 9999},
                                    format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)