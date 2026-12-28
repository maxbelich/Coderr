from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status

from .test_order_count import OrderCountTestBase

User = get_user_model()


class CompletedOrderCountTest(OrderCountTestBase):

    def test_completed_order_count_as_business(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('completed-order-count', kwargs={'business_user_id': self.business.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {'completed_order_count': 2})

    def test_completed_order_count_as_customer(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        url = reverse('completed-order-count', kwargs={'business_user_id': self.business.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {'completed_order_count': 2})

    def test_completed_order_count_no_orders(self):
        self.no_orders_business = User.objects.create_user(
            username='other_dev_no', email='other_dev_no@mail.de',
            password='pw123', type='business',
        )
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('completed-order-count', kwargs={'business_user_id': self.no_orders_business.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {'completed_order_count': 0})

    def test_completed_order_count_unauthenticated(self):
        url = reverse('completed-order-count', kwargs={'business_user_id': self.business.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_completed_order_count_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('completed-order-count', kwargs={'business_user_id': 9999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_completed_order_count_for_customer_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        url = reverse('completed-order-count', kwargs={'business_user_id': self.customer.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)