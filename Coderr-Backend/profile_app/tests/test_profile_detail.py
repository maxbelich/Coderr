import tempfile

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

User = get_user_model()


class BaseProfileDetailTest(APITestCase):

    EXPECTED_KEYS = {'user', 'username', 'first_name', 'last_name',
                     'file', 'location', 'tel', 'description', 
                     'working_hours', 'type', 'email', 'created_at',}

    def setUp(self):
        self.user = User.objects.create_user(
            username='testUser',
            email='test@mail.de',
            password='testPassword123',
            type='customer',
            )
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
        self.url = reverse('profile-detail', kwargs={'pk': self.user.id})


class ProfileDetailGetTest(BaseProfileDetailTest):

    def test_self_profile_get(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data.keys()), self.EXPECTED_KEYS)
        self.assertEqual(response.data['user'], self.user.id)
        self.assertEqual(response.data['username'], self.user.username)
        self.assertEqual(response.data['email'], self.user.email)
        self.assertEqual(response.data['type'], self.user.type)

    def test_other_profile_get(self):
        other_user = User.objects.create_user(
            username='testBusinessUser',
            email='testBusiness@mail.de',
            password='testPassword123',
            type='business',
            )
        url = reverse('profile-detail', kwargs={'pk': other_user.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user'], other_user.id)
        self.assertEqual(response.data['type'], 'business')

    def test_empty_fields_return_empty_string_get(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        empty_fields = ('first_name', 'last_name', 'location',
                        'tel', 'description', 'working_hours',)
        for field in empty_fields:
            self.assertEqual(response.data[field], '')

    def test_profile_get_unauthenticated(self):
        self.client.credentials()
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_get_not_found(self):
        url = reverse('profile-detail', kwargs={'pk': 9999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class ProfileDetailPatchTest(BaseProfileDetailTest):

    def test_patch_own_profile_success(self):
        data = {
            'first_name': 'Max', 'last_name': 'Mustermann',
            'location': 'Berlin', 'tel': '123456789',
            'description': 'Backend Dev', 'working_hours': '9-17',
            'email': 'new@mail.de',
        }
        response = self.client.patch(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data.keys()), self.EXPECTED_KEYS)
        self.user.refresh_from_db()
        self.assertEqual(self.user.location, 'Berlin')
        self.assertEqual(self.user.email, 'new@mail.de')

    def test_patch_own_profile_partial(self):
        response = self.client.patch(
            self.url, {'location': 'Hamburg'}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertEqual(self.user.location, 'Hamburg')
        self.assertEqual(self.user.email, 'test@mail.de')

    def test_patch_own_profile_file_upload(self):
        image = SimpleUploadedFile(
            'avatar.jpg', b'image_bytes', content_type='image/jpeg'
        )
        with tempfile.TemporaryDirectory() as tmp_dir:
            with override_settings(MEDIA_ROOT=tmp_dir):
                response = self.client.patch(
                    self.url, {'file': image}, format='multipart'
                )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNotNone(response.data['file'])

    def test_patch_read_only_fields_ignored(self):
        data = {'type': 'business', 'username': 'hackedUser'}
        response = self.client.patch(self.url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertEqual(self.user.type, 'customer')
        self.assertEqual(self.user.username, 'testUser')

    def test_patch_other_profile_forbidden(self):
        other_user = User.objects.create_user(
            username='otherUser',
            email='other@mail.de',
            password='testPassword123',
            type='business',
        )
        url = reverse('profile-detail', kwargs={'pk': other_user.id})
        response = self.client.patch(url, {'location': 'Munich'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_patch_profile_unauthenticated(self):
        self.client.credentials()
        response = self.client.patch(
            self.url, {'location': 'Berlin'}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_patch_profile_not_found(self):
        url = reverse('profile-detail', kwargs={'pk': 9999})
        response = self.client.patch(url, {'location': 'Berlin'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_patch_own_profile_invalid_email(self):
        response = self.client.patch(
            self.url, {'email': 'invalid email'}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        