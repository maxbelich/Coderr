from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

User = get_user_model()

GUEST_USERS = [
    {
        'username': 'andrey',
        'password': 'asdasd',
        'email': 'andrey.guest@coderr.de',
        'type': 'customer',
        'first_name': 'Andrey',
        'last_name': 'Guest',
    },
    {
        'username': 'kevin',
        'password': 'asdasd24',
        'email': 'kevin.guest@coderr.de',
        'type': 'business',
        'first_name': 'Kevin',
        'last_name': 'Guest',
        'location': 'Berlin',
        'working_hours': '9-17',
    },
]


class Command(BaseCommand):
    """Management command to create or reset Coderr guest accounts."""

    help = 'Create or reset the default customer and business guest accounts.'

    def handle(self, *args, **options):
        """Ensure both guest accounts exist with their default credentials."""
        for guest_data in GUEST_USERS:
            user, created = self._create_or_update_guest(guest_data)
            action = 'Created' if created else 'Updated'
            self.stdout.write(
                self.style.SUCCESS(f'{action} guest user: {user.username}')
            )

    def _create_or_update_guest(self, guest_data):
        """Create a guest user or reset its fields and password."""
        data = guest_data.copy()
        password = data.pop('password')
        username = data.pop('username')
        user, created = User.objects.update_or_create(
            username=username,
            defaults=data,
        )
        user.set_password(password)
        user.save(update_fields=['password'])
        return user, created
