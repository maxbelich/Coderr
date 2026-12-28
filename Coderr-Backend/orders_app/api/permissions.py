from rest_framework.permissions import BasePermission


class IsCustomerUser(BasePermission):
    """Allow access only to authenticated customer accounts."""

    def has_permission(self, request, view):
        """Check that the requesting user is an authenticated customer."""
        return (
            request.user.is_authenticated
            and request.user.type == 'customer'
        )


class IsOrderBusinessUser(BasePermission):
    """Allow order updates only for the assigned business user."""

    def has_object_permission(self, request, view, obj):
        """Grant access only if request.user is the order's business_user."""
        return obj.business_user == request.user
