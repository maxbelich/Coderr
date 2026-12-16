from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .test_offers_list import create_offer_with_details

User = get_user_model()

OFFER_RETRIEVE_KEYS = {
    'id', 'user', 'title', 'image', 'description',
    'created_at', 'updated_at', 'details',
    'min_price', 'min_delivery_time',
}


class OfferRetrieveTest(APITestCase):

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
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        self.offer = create_offer_with_details(
            self.business_user, 'Logo Design', 'Creative Branding', 100, 5,
        )
        self.url = reverse('offer-detail', kwargs={'pk': self.offer.pk})

    def test_get_offer_authenticated(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        self.assertEqual(set(data.keys()), OFFER_RETRIEVE_KEYS)
        self.assertEqual(len(data['details']), 3)
        self.assertEqual(set(data['details'][0].keys()), {'id', 'url'})
        self.assertEqual(data['min_price'], 100)
        self.assertEqual(data['min_delivery_time'], 5)

    def test_get_offer_unauthenticated(self):
        self.client.credentials()
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_get_offer_not_found(self):
        url = reverse('offer-detail', kwargs={'pk': 9999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)