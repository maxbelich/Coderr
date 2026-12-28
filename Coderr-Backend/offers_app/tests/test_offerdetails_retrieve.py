from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .test_offers_list import create_offer_with_details

User = get_user_model()


DETAIL_KEYS = {
    'id', 'title', 'revisions', 'delivery_time_in_days',
    'price', 'features', 'offer_type',
}


class OfferDetailRetrieveTest(APITestCase):

    def setUp(self):
        self.business_user = User.objects.create_user(
            username='designer', email='d@mail.de',
            password='pw123', type='business',
        )
        self.customer_user = User.objects.create_user(
            username='buyer', email='b@mail.de',
            password='pw123', type='customer',
        )
        self.customer_token = Token.objects.create(user=self.customer_user)
        self.offer = create_offer_with_details(
            self.business_user, 'Logo Design', 'Creative Branding', 100, 5,
        )
        self.detail = self.offer.details.first()
        self.url = reverse('offerdetail-detail', kwargs={'pk': self.detail.pk})

    def test_get_offerdetail_authenticated(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data.keys()), DETAIL_KEYS)
        self.assertEqual(response.data['id'], self.detail.id)
        self.assertEqual(response.data['title'], self.detail.title)

    def test_get_offerdetail_unauthenticated(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_get_offerdetail_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        url = reverse('offerdetail-detail', kwargs={'pk': 9999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)