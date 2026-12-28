from django_filters import FilterSet, NumberFilter

from offers_app.models import Offer


class OfferFilter(FilterSet):
    """Filter offers by creator, minimum price, and maximum delivery time."""

    creator_id = NumberFilter(field_name='user_id')
    min_price = NumberFilter(field_name='min_price', lookup_expr='gte')
    max_delivery_time = NumberFilter(
        field_name='min_delivery_time',
        lookup_expr='lte',
    )

    class Meta:
        model = Offer
        fields = ['creator_id', 'min_price', 'max_delivery_time']
