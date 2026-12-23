from rest_framework.pagination import PageNumberPagination


class OfferPagination(PageNumberPagination):
    """Paginate offer listings with a default page size of 6."""

    page_size = 6
    page_size_query_param = 'page_size'
