from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from orders_app.models import Order

User = get_user_model()

ORDER_KEYS = {
    'id', 'customer_user', 'business_user', 'title',
    'revisions', 'delivery_time_in_days', 'price',
    'features', 'offer_type', 'status',
    'created_at', 'updated_at',
}


def create_order(customer, business, title='Logo Design',
                 status_value='in_progress', price=150):
    return Order.objects.create(
        customer_user=customer,
        business_user=business,
        title=title,
        revisions=3,
        delivery_time_in_days=5,
        price=price,
        features=['Logo Design', 'Visitenkarten'],
        offer_type='basic',
        status=status_value,
    )


class OrderListTest(APITestCase):

    def setUp(self):
        self.customer = User.objects.create_user(
            username='buyer', email='buyer@mail.de',
            password='pw123', type='customer',
        )
        self.business = User.objects.create_user(
            username='designer', email='designer@mail.de',
            password='pw123', type='business',
        )
        self.other_customer = User.objects.create_user(
            username='other_buyer', email='other_buyer@mail.de',
            password='pw123', type='customer',
        )
        self.other_business = User.objects.create_user(
            username='other_dev', email='other_dev@mail.de',
            password='pw123', type='business',
        )
        self.customer_token = Token.objects.create(user=self.customer)
        self.business_token = Token.objects.create(user=self.business)
        self.order = create_order(self.customer, self.business)
        self.other_order = create_order(
            self.other_customer, self.other_business, title='Web App',
        )
        self.url = reverse('order-list')

    def test_get_orders_as_customer(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.order.id)
        self.assertEqual(set(response.data[0].keys()), ORDER_KEYS)

    def test_get_orders_as_business(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.order.id)
        self.assertEqual(set(response.data[0].keys()), ORDER_KEYS)

    def test_get_orders_empty_for_user_without_orders(self):
        customer = User.objects.create_user(
            username='empty_user', email='empty_user@mail.de',
            password='pw123', type='customer',
        )
        customer = Token.objects.create(user=customer)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {customer.key}')
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, [])

    def test_get_orders_unauthenticated(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)