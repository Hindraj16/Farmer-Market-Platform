from rest_framework.permissions import BasePermission

class IsSeller(BasePermission):
    def has_permission(self, request, view):
        return (request.user.is_authenticated and request.user.role == "seller")
class IsUser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'user')

class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')

class IsDelivery(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'delivery')
    

from rest_framework.permissions import BasePermission, SAFE_METHODS
    
class IsOwnerOrReadOnly(BasePermission):
    """Allow edits only to object owner or administrative staff."""
    
    def has_object_permission(self, request, view, obj):
        
        print("==============")
        print("Method:", request.method)
        print("Logged User:", request.user.id, request.user.email)
        print("Product Owner:", obj.farmer.id, obj.farmer.email)
        print("Is Admin:", request.user.role)
        print("Owner Match:", obj.farmer_id == request.user.id)
        # 1. Allow all safe read-only methods (GET, HEAD, OPTIONS)
        if request.method in SAFE_METHODS:
            return True
            
        # 2. Master Admin Bypass: If user is staff or superuser, grant full write access
        if request.user and (request.user.is_staff or request.user.is_superuser):
            return True

        # 3. Direct User Model Check: If the object *is* a User instance
        if obj == request.user:
            return True

        # 4. Profile/Related Object Checks
        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'seller'):
            return obj.seller == request.user

        return False

class IsOwnerOrAdmin(BasePermission):
    """
    Object-level permission to ensure users can only modify their own items.
    """
    def hasattr_permission(self, request, view):
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff:
            return True
        return obj.farmer == request.user

# ------------------------------------------------------------------
# PERMISSIONS
# ------------------------------------------------------------------
class IsSellerPermission(BasePermission):
    """
    Ensures the user is authenticated and possesses seller/farmer privileges.
    """
    def has_permission(self, request, view):
        return (
            request.user 
            and request.user.is_authenticated 
            and (getattr(request.user, 'is_seller', False) or getattr(request.user, 'is_farmer', False))
        )

