from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .test_reviews_list import REVIEW_KEYS, create_review

User = get_user_model()


class ReviewUpdateTest(APITestCase):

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
        self.other_business = User.objects.create_user(
            username='other_dev', email='other_dev@mail.de',
            password='pw123', type='business',
        )
        self.customer_token = Token.objects.create(user=self.customer)
        self.other_customer_token = Token.objects.create(user=self.other_customer)
        self.business_token = Token.objects.create(user=self.business)
        self.review = create_review(self.business, self.customer)
        self.url = reverse('review-detail', kwargs={'pk': self.review.pk})

    def test_update_review_as_owner(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        payload = {'rating': 5, 'description': 'Noch besser!'}
        response = self.client.patch(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data.keys()), REVIEW_KEYS)
        self.review.refresh_from_db()
        self.assertEqual(self.review.rating, 5)
        self.assertEqual(self.review.description, 'Noch besser!')

    def test_update_review_readonly_fields_unchanged(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        payload = {
            'rating': 3,
            'business_user': self.other_business.id,
            'reviewer': self.other_customer.id,
        }
        response = self.client.patch(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.review.refresh_from_db()
        self.assertEqual(self.review.rating, 3)
        self.assertEqual(self.review.business_user, self.business)
        self.assertEqual(self.review.reviewer, self.customer)

    def test_update_review_invalid_rating(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        response = self.client.patch(self.url, {'rating': 6}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.review.refresh_from_db()
        self.assertEqual(self.review.rating, 4)

    def test_update_review_unauthenticated(self):
        response = self.client.patch(self.url, {'rating': 1}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.review.refresh_from_db()
        self.assertEqual(self.review.rating, 4)

    def test_update_review_as_other_customer_forbidden(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.other_customer_token.key}',
        )
        response = self.client.patch(self.url, {'rating': 1}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.review.refresh_from_db()
        self.assertEqual(self.review.rating, 4)

    def test_update_review_as_business_forbidden(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.business_token.key}')
        response = self.client.patch(self.url, {'rating': 1}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.review.refresh_from_db()
        self.assertEqual(self.review.rating, 4)

    def test_update_review_not_found(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.customer_token.key}')
        url = reverse('review-detail', kwargs={'pk': 9999})
        response = self.client.patch(url, {'rating': 5}, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)