from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from offers_app.models import Offer, OfferDetail

User = get_user_model()


PAGINATION_KEYS = {'count', 'next', 'previous', 'results'}
OFFER_LIST_KEYS = {
    'id', 'user', 'title', 'image', 'description',
    'created_at', 'updated_at', 'details',
    'min_price', 'min_delivery_time', 'user_details',
}
USER_DETAIL_KEYS = {'first_name', 'last_name', 'username'}


def create_offer_with_details(user, title, description, price, days):
    offer = Offer.objects.create(
        user=user, title=title, description=description,
    )
    for idx, offer_type in enumerate(('basic', 'standard', 'premium')):
        OfferDetail.objects.create(
            offer=offer,
            title=f'{offer_type.title()} {title}',
            revisions=idx + 1,
            delivery_time_in_days=days + idx,
            price=price + (idx * 100),
            features=['Feature 1'],
            offer_type=offer_type,
        )
    return offer


class OfferListTest(APITestCase):

    def setUp(self):
        self.user1 = User.objects.create_user(
            username='designer', email='d@mail.de',
            password='pw123', type='business',
            first_name='Anna', last_name='Kunst',
        )
        self.user2 = User.objects.create_user(
            username='developer', email='dev@mail.de',
            password='pw123', type='business',
            first_name='Ben', last_name='Code',
        )
        self.offer1 = create_offer_with_details(
            self.user1, 'Logo Design', 'Creative Branding', 100, 5,
        )
        self.offer2 = create_offer_with_details(
            self.user2, 'Web Dev', 'Django Backend', 300, 2,
        )
        self.url = reverse('offer-list')

    def test_list_offers_unauthenticated_and_structure(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data.keys()), PAGINATION_KEYS)
        first = response.data['results'][0]
        self.assertEqual(set(first.keys()), OFFER_LIST_KEYS)
        self.assertEqual(set(first['user_details'].keys()), USER_DETAIL_KEYS)
        self.assertEqual(len(first['details']), 3)
        detail = first['details'][0]
        self.assertEqual(set(detail.keys()), {'id', 'url'})
        self.assertEqual(detail['url'], f"/offerdetails/{detail['id']}/")

    def test_list_offers_min_price_and_delivery_time(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        by_id = {item['id']: item for item in response.data['results']}
        self.assertEqual(by_id[self.offer1.id]['min_price'], 100)
        self.assertEqual(by_id[self.offer1.id]['min_delivery_time'], 5)

    def test_filter_by_creator_id(self):
        response = self.client.get(self.url, {'creator_id': self.user1.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['id'], self.offer1.id)

    def test_filter_by_min_price(self):
        response = self.client.get(self.url, {'min_price': 200})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['id'], self.offer2.id)

    def test_filter_by_max_delivery_time(self):
        response = self.client.get(self.url, {'max_delivery_time': 3})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['id'], self.offer2.id)

    def test_search_by_title_and_description(self):
        response = self.client.get(self.url, {'search': 'Django'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['id'], self.offer2.id)

    def test_ordering_by_min_price(self):
        asc = self.client.get(self.url, {'ordering': 'min_price'})
        self.assertEqual(asc.status_code, status.HTTP_200_OK)
        asc_ids = [item['id'] for item in asc.data['results']]
        self.assertEqual(asc_ids, [self.offer1.id, self.offer2.id])

        desc = self.client.get(self.url, {'ordering': '-min_price'})
        desc_ids = [item['id'] for item in desc.data['results']]
        self.assertEqual(desc_ids, [self.offer2.id, self.offer1.id])

    def test_pagination_default_and_custom_page_size(self):
        for i in range(5):
            create_offer_with_details(self.user1, f'Extra {i}', 'Desc', 150, 4)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 7)
        self.assertEqual(len(response.data['results']), 6)
        self.assertIsNotNone(response.data['next'])

        page2 = self.client.get(self.url, {'page_size': 2, 'page': 2})
        self.assertEqual(len(page2.data['results']), 2)

    def test_empty_query_params_ignored(self):
        params = {
            'creator_id': '', 'min_price': '', 'max_delivery_time': '',
            'search': '', 'ordering': '',
        }
        response = self.client.get(self.url, params)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 2)

    def test_invalid_query_params_return_400(self):
        res1 = self.client.get(self.url, {'max_delivery_time': 'abc'})
        self.assertEqual(res1.status_code, status.HTTP_400_BAD_REQUEST)
        res2 = self.client.get(self.url, {'min_price': 'abc'})
        self.assertEqual(res2.status_code, status.HTTP_400_BAD_REQUEST)

