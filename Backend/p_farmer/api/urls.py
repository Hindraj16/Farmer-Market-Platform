# urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
# from rest_framework.routers import DefaultRouter
from .views import *

# router = DefaultRouter()
# router.register(r'users', UserViewSet, basename='users')
# router.register(r'categories', CategoryViewSet, basename='categories')
# router.register(r'products', ProductViewSet, basename='products')
# router.register(r'product-details', ProductDetailsViewSet, basename='productdetails')
# router.register(r'orders', OrderViewSet, basename='orders')
# router.register(r'payments', PaymentViewSet, basename='payments')
# router.register(r'reviews', ReviewViewSet, basename='reviews')
# router.register(r'wishlist', WishlistViewSet, basename='wishlist')
# router.register(r'notifications', NotificationViewSet, basename='notifications')
# router.register(r'delivery-persons', DeliveryPersonViewSet, basename='deliverypersons')
# router.register(r'delivery-status', DeliveryStatusViewSet, basename='deliverystatus')

# urlpatterns = [
#     path('register/', RegisterView.as_view(), name='register'),
#     path('profiles/<str:username>/', profiles),
#     path('cart/', include([
#         path('', CartViewSet.as_view({'get': 'list'})),
#         path('add-item/', CartViewSet.as_view({'post': 'add_item'})),
#         path('remove-item/', CartViewSet.as_view({'post': 'remove_item'})),
#         path('clear/', CartViewSet.as_view({'post': 'clear'})),
#     ])),
#     path('checkout/', CheckoutView.as_view(), name='checkout'),
#     path('', include(router.urls)),
# ]

urlpatterns = [
    path('register/', register),
    path('login/', login),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path('profiles/<int:userId>/', profile_detail),
    # path("profiles/<str:username>/update/", update_profile)

]