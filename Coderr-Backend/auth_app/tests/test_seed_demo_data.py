from django.contrib.auth import get_user_model
from django.core.management import call_command
from rest_framework.test import APITestCase

from offers_app.models import Offer, OfferDetail
from orders_app.models import Order
from reviews_app.models import Review

User = get_user_model()


class SeedDemoDataCommandTest(APITestCase):

    def test_seeds_guests_offers_and_details(self):
        call_command('seed_demo_data')
        self.assertEqual(User.objects.count(), 2)
        self.assertEqual(Offer.objects.count(), 2)
        self.assertEqual(OfferDetail.objects.count(), 6)
        for offer in Offer.objects.all():
            offer_types = set(offer.details.values_list('offer_type', flat=True))
            self.assertEqual(offer_types, {'basic', 'standard', 'premium'})

    def test_seeds_orders_and_review(self):
        call_command('seed_demo_data')
        self.assertEqual(Order.objects.count(), 2)
        self.assertEqual(Order.objects.filter(status='in_progress').count(), 1)
        self.assertEqual(Order.objects.filter(status='completed').count(), 1)
        self.assertEqual(Review.objects.count(), 1)

    def test_seed_demo_data_is_idempotent(self):
        call_command('seed_demo_data')
        call_command('seed_demo_data')
        self.assertEqual(User.objects.count(), 2)
        self.assertEqual(Offer.objects.count(), 2)
        self.assertEqual(OfferDetail.objects.count(), 6)
        self.assertEqual(Order.objects.count(), 2)
        self.assertEqual(Review.objects.count(), 1)