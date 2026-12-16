from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from offers_app.models import Offer, OfferDetail
from .test_offers_list import create_offer_with_details

User = get_user_model()


class OfferDeleteTest(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner', email='owner@mail.de',
            password='pw123', type='business',
        )
        self.other_user = User.objects.create_user(
            username='other', email='other@mail.de',
            password='pw123', type='business',
        )
        self.owner_token = Token.objects.create(user=self.owner)
        self.other_token = Token.objects.create(user=self.other_user)
        self.offer = create_offer_with_details(
            self.owner, 'Logo Design', 'Creative Branding', 100, 5,
        )
        self.url = reverse('offer-detail', kwargs={'pk': self.offer.pk})

    def test_delete_offer_by_owner(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.owner_token.key}')
        response = self.client.delete(self.url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Offer.objects.filter(pk=self.offer.pk).exists())
        self.assertEqual(OfferDetail.objects.filter(offer_id=self.offer.pk).count(), 0)

    def test_delete_offer_unauthenticated(self):
        response = self.client.delete(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertTrue(Offer.objects.filter(pk=self.offer.pk).exists())

    def test_delete_offer_by_non_owner(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.other_token.key}')
        response = self.client.delete(self.url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(Offer.objects.filter(pk=self.offer.pk).exists())

    def test_delete_offer_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.owner_token.key}')
        url = reverse('offer-detail', kwargs={'pk': 9999})
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)