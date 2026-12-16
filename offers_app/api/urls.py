from django.urls import path

from .views import OfferListCreateView, OfferDetailRetrieveView


urlpatterns = [
    path('offers/', OfferListCreateView.as_view(), name='offer-list'),
    path('offerdetails/<int:pk>/', OfferDetailRetrieveView.as_view(), name='offerdetail-detail'),
    ]