from rest_framework.permissions import BasePermission


class IsCustomerUser(BasePermission):
    """Allow access only to authenticated customer accounts."""

    def has_permission(self, request, view):
        """Check that the requesting user is an authenticated customer."""
        return (
            request.user.is_authenticated
            and request.user.type == 'customer'
        )


class IsReviewOwner(BasePermission):
    """Allow review edits and deletions only for the original reviewer."""

    def has_object_permission(self, request, view, obj):
        """Grant access only if request.user authored the review."""
        return obj.reviewer == request.user
