from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from offers_app.models import Offer, OfferDetail

User = get_user_model()


OFFER_KEYS = {'id', 'title', 'image', 'description', 'details'}
DETAIL_KEYS = {
    'id', 'title', 'revisions', 'delivery_time_in_days',
    'price', 'features', 'offer_type',
}


def get_valid_payload():
    return {
        'title': 'Grafikdesign-Paket',
        'image': None,
        'description': 'Ein umfassendes Grafikdesign-Paket.',
        'details': [
            {
                'title': 'Basic Design',
                'revisions': 2,
                'delivery_time_in_days': 5,
                'price': 100,
                'features': ['Logo Design', 'Visitenkarte'],
                'offer_type': 'basic',
            },
            {
                'title': 'Standard Design',
                'revisions': 5,
                'delivery_time_in_days': 7,
                'price': 200,
                'features': ['Logo Design', 'Visitenkarte', 'Briefpapier'],
                'offer_type': 'standard',
            },
            {
                'title': 'Premium Design',
                'revisions': 10,
                'delivery_time_in_days': 10,
                'price': 500,
                'features': ['Logo Design', 'Visitenkarte', 'Flyer'],
                'offer_type': 'premium',
            },
        ],
    }


class OfferCreateTest(APITestCase):

    def setUp(self):
        self.business_user = User.objects.create_user(
            username='testBusinessUser',
            email='testBusiness@mail.de',
            password='testPassword123',
            type='business',
            )
        self.token = Token.objects.create(user=self.business_user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
        self.url = reverse('offer-list')

    def test_create_offer_success(self):
        payload = get_valid_payload()
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(set(response.data.keys()), OFFER_KEYS)
        self.assertEqual(len(response.data['details']), 3)
        for detail in response.data['details']:
            self.assertEqual(set(detail.keys()), DETAIL_KEYS)
        self.assertEqual(Offer.objects.count(), 1)
        self.assertEqual(OfferDetail.objects.count(), 3)
        self.assertEqual(Offer.objects.first().user, self.business_user)


    def test_create_offer_with_unlimited_revisions(self):
        payload = get_valid_payload()
        payload['details'][0]['revisions'] = -1
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['details'][0]['revisions'], -1)

    def test_create_offer_unauthenticated(self):
        self.client.credentials()
        payload = get_valid_payload()
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_offer_as_customer_forbidden(self):
        self.customer_user = User.objects.create_user(
            username='testCustomerUser',
            email='testCustomer@mail.de',
            password='testPassword123',
            type='customer',
            )
        customer_token = Token.objects.create(user=self.customer_user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {customer_token.key}')
        payload = get_valid_payload()
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_create_offer_with_two_details_fails(self):
        payload = get_valid_payload()
        payload['details'].pop()
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Offer.objects.count(), 0)

    def test_create_offer_with_duplicate_offer_type_fails(self):
        payload = get_valid_payload()
        payload['details'][1]['offer_type'] = 'basic'
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Offer.objects.count(), 0)

    def test_create_offer_missing_title_fails(self):
        payload = get_valid_payload()
        payload.pop('title')
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Offer.objects.count(), 0)