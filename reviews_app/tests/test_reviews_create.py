from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from reviews_app.models import Review
from .test_reviews_list import REVIEW_KEYS, create_review

User = get_user_model()


class ReviewCreateTest(APITestCase):

    def setUp(self):
        self.customer = User.objects.create_user(
            username='buyer', email='buyer@mail.de',
            password='pw123', type='customer',
        )
        self.other_customer = User.objects.create_user(
            username='other_buyer', email='other_buyer@mail.de',
            password='pw123', type='customer',
        )
        self.business = User.objects.create_user(
            username='designer', email='designer@mail.de',
            password='pw123', type='business',
        )
        self.customer_token = Token.objects.create(user=self.customer)
        self.business_token = Token.objects.create(user=self.business)
        self.url = reverse('review-list')
        self.payload = {
            'business_user': self.business.id,
            'rating': 5,
            'description': 'Top Arbeit!',
        }

    def test_create_review_as_customer(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.customer_token.key}',
        )
        response = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Review.objects.count(), 1)
        self.assertEqual(set(response.data.keys()), REVIEW_KEYS)
        self.assertEqual(response.data['reviewer'], self.customer.id)

    def test_create_review_unauthenticated(self):
        response = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(Review.objects.count(), 0)

    def test_create_review_as_business_forbidden(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.business_token.key}',
        )
        response = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(Review.objects.count(), 0)

    def test_create_duplicate_review_forbidden(self):
        create_review(self.business, self.customer)
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.customer_token.key}',
        )
        response = self.client.post(self.url, self.payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(Review.objects.count(), 1)

    def test_create_review_missing_fields(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.customer_token.key}',
        )
        response = self.client.post(self.url, {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_review_invalid_rating(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.customer_token.key}',
        )
        payload = {**self.payload, 'rating': 6}
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_review_for_non_business_user(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.customer_token.key}',
        )
        payload = {**self.payload, 'business_user': self.other_customer.id}
        response = self.client.post(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)