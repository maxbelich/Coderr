from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class CreateGuestsCommandTest(APITestCase):

    def setUp(self):
        self.login_url = reverse('login')

    def test_creates_customer_and_business_guests(self):
        call_command('create_guests')
        self.assertEqual(User.objects.count(), 2)
        customer = User.objects.get(username='andrey')
        business = User.objects.get(username='kevin')
        self.assertEqual(customer.type, 'customer')
        self.assertEqual(business.type, 'business')
        self.assertTrue(customer.email)
        self.assertTrue(business.email)

    def test_customer_guest_can_login(self):
        call_command('create_guests')
        data = {'username': 'andrey', 'password': 'asdasd'}
        response = self.client.post(self.login_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)

    def test_business_guest_can_login(self):
        call_command('create_guests')
        data = {'username': 'kevin', 'password': 'asdasd24'}
        response = self.client.post(self.login_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)

    def test_command_is_idempotent_and_resets_guests(self):
        call_command('create_guests')
        customer = User.objects.get(username='andrey')
        customer.set_password('changed123')
        customer.save()
        call_command('create_guests')
        self.assertEqual(User.objects.count(), 2)
        data = {'username': 'andrey', 'password': 'asdasd'}
        response = self.client.post(self.login_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)