from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsBusinessUser(BasePermission):
    """Allow access only to authenticated business accounts."""

    def has_permission(self, request, view):
        """Check that the requesting user is an authenticated business user."""
        return (
            request.user.is_authenticated
            and request.user.type == 'business'
        )


class IsOfferOwner(BasePermission):
    """Allow safe methods for authenticated users, mutations only for owner."""

    def has_object_permission(self, request, view, obj):
        """Grant write access only if the offer belongs to request.user."""
        if request.method in SAFE_METHODS:
            return True
        return obj.user == request.user
