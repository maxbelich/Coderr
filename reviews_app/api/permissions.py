from rest_framework.permissions import BasePermission


class IsCustomerUser(BasePermission):
    def has_permission(self, request, view):
        return request.user.type == 'customer'


class IsReviewOwner(BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.reviewer == request.user