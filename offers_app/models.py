from django.conf import settings
from django.db import models


OFFER_TYPE_CHOICES = [
    ('basic', 'Basic'),
    ('standard', 'Standard'),
    ('premium', 'Premium'),
]


class Offer(models.Model):
    """Service offer created by a business user with three pricing tiers."""

    class Meta:
        verbose_name = 'Offer'
        verbose_name_plural = 'Offers'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='offers',
    )
    title = models.CharField(max_length=255)
    image = models.ImageField(blank=True, null=True, upload_to='offers/')
    description = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.user} ({self.title})'


class OfferDetail(models.Model):
    """Pricing tier (basic, standard, or premium) belonging to an Offer."""

    class Meta:
        verbose_name = 'Offer-Detail'
        verbose_name_plural = 'Offer-Details'
        constraints = [
            models.UniqueConstraint(
                fields=['offer', 'offer_type'],
                name='unique_offer_type_per_offer',
            ),
        ]

    offer = models.ForeignKey(
        Offer,
        on_delete=models.CASCADE,
        related_name='details',
    )
    title = models.CharField(max_length=255)
    revisions = models.IntegerField()
    delivery_time_in_days = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    features = models.JSONField(default=list)
    offer_type = models.CharField(
        max_length=20,
        choices=OFFER_TYPE_CHOICES,
        default='basic',
    )

    def __str__(self):
        return f'{self.offer} ({self.title})'


