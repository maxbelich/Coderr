from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsBusinessUser(BasePermission):
    def has_permission(self, request, view):
        if request.user.is_authenticated and request.user.type == 'business':
            return True
        return False


class IsOfferOwner(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return obj.user == request.user