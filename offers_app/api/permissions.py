from rest_framework.permissions import BasePermission


class IsBusinessUser(BasePermission):
    def has_permission(self, request, view):
        if request.user.is_authenticated and request.user.type == 'business':
            return True
        return False