from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import BaseCommand

from offers_app.models import Offer, OfferDetail
from orders_app.models import Order
from reviews_app.models import Review

User = get_user_model()

DEMO_OFFERS = [
    {
        'title': 'Web Development & Landing Page',
        'description': 'Modern, responsive websites with clean code.',
        'details': [
            {
                'offer_type': 'basic',
                'title': 'Landing Page Basic',
                'revisions': 2,
                'delivery_time_in_days': 5,
                'price': Decimal('199.00'),
                'features': ['Responsive Design', 'Contact Form'],
            },
            {
                'offer_type': 'standard',
                'title': 'Website Standard',
                'revisions': 4,
                'delivery_time_in_days': 10,
                'price': Decimal('499.00'),
                'features': [
                    'Up to 5 Pages',
                    'Basic SEO',
                    'Responsive Design',
                ],
            },
            {
                'offer_type': 'premium',
                'title': 'Web App Premium',
                'revisions': -1,
                'delivery_time_in_days': 14,
                'price': Decimal('999.00'),
                'features': [
                    'Unlimited Revisions',
                    'API Integration',
                    'Performance Tuning',
                ],
            },
        ],
    },
    {
        'title': 'UI/UX Design & Prototyping',
        'description': 'User-friendly interfaces and clickable prototypes.',
        'details': [
            {
                'offer_type': 'basic',
                'title': 'Wireframe Basic',
                'revisions': 2,
                'delivery_time_in_days': 3,
                'price': Decimal('149.00'),
                'features': ['3 Screens', 'Figma File'],
            },
            {
                'offer_type': 'standard',
                'title': 'Design System Standard',
                'revisions': 5,
                'delivery_time_in_days': 7,
                'price': Decimal('399.00'),
                'features': [
                    '8 Screens',
                    'Components',
                    'Clickable Prototype',
                ],
            },
            {
                'offer_type': 'premium',
                'title': 'Full Product Design',
                'revisions': -1,
                'delivery_time_in_days': 12,
                'price': Decimal('799.00'),
                'features': [
                    'Unlimited Revisions',
                    'Design System',
                    'Dev Handoff',
                ],
            },
        ],
    },
]

DEMO_ORDERS = [
    {
        'offer_title': 'Web Development & Landing Page',
        'offer_type': 'basic',
        'status': 'in_progress',
    },
    {
        'offer_title': 'UI/UX Design & Prototyping',
        'offer_type': 'standard',
        'status': 'completed',
    },
]

DEMO_REVIEW = {
    'rating': 5,
    'description': 'Fast delivery and great communication.',
}


class Command(BaseCommand):
    """Management command to seed idempotent demo data for guest accounts."""

    help = (
        'Seed idempotent demo offers, orders and a review for guest accounts.'
    )

    def handle(self, *args, **options):
        """Ensure guest accounts and seed idempotent demo data."""
        call_command('create_guests')
        customer = User.objects.get(username='andrey')
        business = User.objects.get(username='kevin')
        self._seed_offers(business)
        self._seed_orders(customer, business)
        self._seed_review(customer, business)
        self.stdout.write(self.style.SUCCESS('Seeded demo data for guests.'))

    def _seed_offers(self, business):
        """Create or update demo offers and their three detail tiers."""
        for offer_data in DEMO_OFFERS:
            offer, _ = Offer.objects.update_or_create(
                user=business,
                title=offer_data['title'],
                defaults={'description': offer_data['description']},
            )
            self._seed_offer_details(offer, offer_data['details'])

    def _seed_offer_details(self, offer, details):
        """Create or update basic, standard and premium details."""
        for detail in details:
            defaults = detail.copy()
            offer_type = defaults.pop('offer_type')
            OfferDetail.objects.update_or_create(
                offer=offer,
                offer_type=offer_type,
                defaults=defaults,
            )

    def _seed_orders(self, customer, business):
        """Create or update demo orders between customer and business."""
        for order_data in DEMO_ORDERS:
            detail = OfferDetail.objects.get(
                offer__user=business,
                offer__title=order_data['offer_title'],
                offer_type=order_data['offer_type'],
            )
            Order.objects.update_or_create(
                customer_user=customer,
                business_user=business,
                title=detail.title,
                defaults=self._order_defaults(detail, order_data['status']),
            )

    def _order_defaults(self, detail, order_status):
        """Build Order default fields from an OfferDetail instance."""
        return {
            'revisions': detail.revisions,
            'delivery_time_in_days': detail.delivery_time_in_days,
            'price': detail.price,
            'features': detail.features,
            'offer_type': detail.offer_type,
            'status': order_status,
        }

    def _seed_review(self, customer, business):
        """Create or update the demo review from customer to business."""
        Review.objects.update_or_create(
            business_user=business,
            reviewer=customer,
            defaults=DEMO_REVIEW,
        )
