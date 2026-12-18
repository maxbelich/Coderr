from rest_framework.permissions import BasePermission


class IsCustomerUser(BasePermission):
    def has_permission(self, request, view):
        if request.user.is_authenticated and request.user.type == 'customer':
            return True
        return False