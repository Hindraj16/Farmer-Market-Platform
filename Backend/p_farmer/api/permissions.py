from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsSeller(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (getattr(request.user, 'role', '') in ['seller', 'farmer'] or getattr(request.user, 'is_seller', False))
        )

class IsUser(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (getattr(request.user, 'role', '') == 'user' or not request.user.is_staff)
        )

class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'admin')
        )

class IsDelivery(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            getattr(request.user, 'role', '') == 'delivery'
        )

class IsOwnerOrReadOnly(BasePermission):
    """Allow edits only to object owner or administrative staff."""
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
            
        if request.user and (request.user.is_staff or request.user.is_superuser):
            return True

        if obj == request.user:
            return True

        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'seller'):
            return obj.seller == request.user
        if hasattr(obj, 'farmer'):
            return obj.farmer == request.user

        return False

class IsOwnerOrAdmin(BasePermission):
    """Object-level permission to ensure users can only modify their own items."""
    def has_permission(self, request, view):
        # FIXED: Changed from hasattr_permission to has_permission
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff or request.user.is_superuser:
            return True
        return getattr(obj, 'farmer', None) == request.user or getattr(obj, 'seller', None) == request.user