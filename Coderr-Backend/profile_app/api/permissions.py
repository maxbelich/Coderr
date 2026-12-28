from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsProfileOwner(BasePermission):
    """Allow safe methods for all authenticated users, edits only for owner."""

    def has_object_permission(self, request, view, obj):
        """Grant write access only if the profile belongs to request.user."""
        if request.method in SAFE_METHODS:
            return True
        return obj == request.user
