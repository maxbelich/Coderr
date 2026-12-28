from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from reviews_app.models import Review

User = get_user_model()

REVIEW_KEYS = {
    'id', 'business_user', 'reviewer',
    'rating', 'description', 'created_at', 'updated_at',
}


def create_review(business, reviewer, rating=4, description='Super Arbeit!'):
    return Review.objects.create(
        business_user=business,
        reviewer=reviewer,
        rating=rating,
        description=description,
    )


class ReviewListTest(APITestCase):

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
        self.token = Token.objects.create(user=self.customer)
        self.review_1 = create_review(self.business, self.customer, rating=5)
        self.review_2 = create_review(
            self.business, self.other_customer, rating=2, description='Okay',
        )
        self.review_3 = create_review(
            self.other_business, self.customer, rating=4, description='Gut',
        )
        self.url = reverse('review-list')
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

    def test_get_reviews_authenticated(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 3)
        self.assertEqual(set(response.data[0].keys()), REVIEW_KEYS)

    def test_filter_reviews_by_business_user_id(self):
        response = self.client.get(
            self.url, {'business_user_id': self.business.id},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        ids = {item['id'] for item in response.data}
        self.assertEqual(ids, {self.review_1.id, self.review_2.id})

    def test_filter_reviews_by_reviewer_id(self):
        response = self.client.get(
            self.url, {'reviewer_id': self.customer.id},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        ids = {item['id'] for item in response.data}
        self.assertEqual(ids, {self.review_1.id, self.review_3.id})

    def test_order_reviews_by_rating(self):
        res_asc = self.client.get(self.url, {'ordering': 'rating'})
        self.assertEqual(res_asc.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [item['rating'] for item in res_asc.data], [2, 4, 5],
        )
        res_desc = self.client.get(self.url, {'ordering': '-rating'})
        self.assertEqual(res_desc.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [item['rating'] for item in res_desc.data], [5, 4, 2],
        )

    def test_order_reviews_by_updated_at(self):
        res_asc = self.client.get(self.url, {'ordering': 'updated_at'})
        self.assertEqual(res_asc.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [item['id'] for item in res_asc.data],
            [self.review_1.id, self.review_2.id, self.review_3.id],
        )
        res_desc = self.client.get(self.url, {'ordering': '-updated_at'})
        self.assertEqual(res_desc.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [item['id'] for item in res_desc.data],
            [self.review_3.id, self.review_2.id, self.review_1.id],
        )

    def test_get_reviews_unauthenticated(self):
        self.client.credentials()
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)