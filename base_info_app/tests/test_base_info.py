from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from offers_app.models import Offer
from reviews_app.models import Review

User = get_user_model()


def create_user(username, user_type):
    return User.objects.create_user(
        username=username,
        email=f'{username}@mail.de',
        password='pw123',
        type=user_type,
    )


def create_review(business, reviewer, rating):
    return Review.objects.create(
        business_user=business,
        reviewer=reviewer,
        rating=rating,
        description='Super Arbeit!',
    )


class BaseInfoTest(APITestCase):

    def setUp(self):
        self.customer_1 = create_user('buyer_1', 'customer')
        self.customer_2 = create_user('buyer_2', 'customer')
        self.business_1 = create_user('designer_1', 'business')
        self.business_2 = create_user('designer_2', 'business')
        self.token = Token.objects.create(user=self.customer_1)
        self.create_sample_data()
        self.url = reverse('base-info')

    def create_sample_data(self):
        Offer.objects.create(user=self.business_1, title='Logo Design')
        Offer.objects.create(user=self.business_2, title='Web Design')
        create_review(self.business_1, self.customer_1, rating=5)
        create_review(self.business_1, self.customer_2, rating=4)
        create_review(self.business_2, self.customer_1, rating=4)

    def test_base_info_unauthenticated(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {
            'review_count': 3,
            'average_rating': 4.3,
            'business_profile_count': 2,
            'offer_count': 2,
        })

    def test_base_info_authenticated(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.token.key}',
        )
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {
            'review_count': 3,
            'average_rating': 4.3,
            'business_profile_count': 2,
            'offer_count': 2,
        })

    def test_base_info_empty_database(self):
        Review.objects.all().delete()
        Offer.objects.all().delete()
        User.objects.all().delete()
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {
            'review_count': 0,
            'average_rating': 0.0,
            'business_profile_count': 0,
            'offer_count': 0,
        })

    def test_base_info_method_not_allowed(self):
        response = self.client.post(self.url, {})
        self.assertEqual(
            response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED,
        )