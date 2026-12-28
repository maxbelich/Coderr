import io
import tempfile

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .test_offers_list import create_offer_with_details

User = get_user_model()

OFFER_KEYS = {'id', 'title', 'image', 'description', 'details'}


def create_test_image():
    buf = io.BytesIO()
    Image.new('RGB', (1, 1), color='red').save(buf, format='PNG')
    return SimpleUploadedFile('offer.png', buf.getvalue(), content_type='image/png')


class OfferUpdateTest(APITestCase):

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
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.owner_token.key}')
        self.offer = create_offer_with_details(
            self.owner, 'Logo Design', 'Creative Branding', 100, 5,
        )
        self.url = reverse('offer-detail', kwargs={'pk': self.offer.pk})

    def test_patch_offer_title_partial(self):
        response = self.client.patch(self.url, {'title': 'Updated Logo'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data.keys()), OFFER_KEYS)
        self.offer.refresh_from_db()
        self.assertEqual(self.offer.title, 'Updated Logo')
        self.assertEqual(self.offer.description, 'Creative Branding')
        self.assertEqual(len(response.data['details']), 3)

    def test_patch_offer_detail_by_offer_type(self):
        basic = self.offer.details.get(offer_type='basic')
        standard = self.offer.details.get(offer_type='standard')
        old_basic_id = basic.id
        payload = {'details': [{'offer_type': 'basic', 'title': 'New Basic', 'price': 150}]}
        response = self.client.patch(self.url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        basic.refresh_from_db()
        standard.refresh_from_db()
        self.assertEqual(basic.id, old_basic_id)
        self.assertEqual(basic.title, 'New Basic')
        self.assertEqual(basic.price, 150)
        self.assertEqual(standard.title, 'Standard Logo Design')

    def test_patch_offer_image_upload(self):
        with tempfile.TemporaryDirectory() as tmp_dir:
            with override_settings(MEDIA_ROOT=tmp_dir):
                response = self.client.patch(self.url,
                                             {'image': create_test_image()},
                                             format='multipart')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNotNone(response.data['image'])

    def test_patch_offer_detail_missing_offer_type(self):
        response = self.client.patch(self.url, {'details': [{'title': 'without type'}]}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_patch_offer_unauthenticated(self):
        self.client.credentials()
        response = self.client.patch(self.url, {'title': 'Hack'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_patch_offer_by_non_owner(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.other_token.key}')
        response = self.client.patch(self.url, {'title': 'Hack'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_patch_offer_not_found(self):
        url = reverse('offer-detail', kwargs={'pk': 9999})
        response = self.client.patch(url, {'title': 'No ID'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)