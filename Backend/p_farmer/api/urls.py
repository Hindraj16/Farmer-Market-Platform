from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from .views import (
    register,
    login,
    ProfileAPIView,
    UserViewSet,
    UserProfileViewSet, 
    AddressViewSet,
    SellerOrderViewSet,
    SellerOrderListView,
    SellerOrderDetailView,
    SellerOrderStatusUpdateView,
    SellerOrderStatisticsView,
    SellerOrderExportView,
    CategoryViewSet,
    ProductViewSet,
    MyProductsViewSet,   
    OrderViewSet,
    CustomerOrderViewSet,
    OrderItemViewSet,
    PaymentViewSet,
    CartViewSet,         
    OrderView,
    WishlistViewSet,
    ReviewViewSet,
    NotificationViewSet,
    SellerDashboardView,
    VendorOnboardView,
)

router = DefaultRouter()

# Router Registrations
router.register(r'user', UserViewSet, basename='user')
router.register(r'user-profiles', UserProfileViewSet, basename='user-profile-viewset')
router.register(r'address', AddressViewSet, basename='address')
router.register(r'products', ProductViewSet, basename='products')
router.register(r'my-products', MyProductsViewSet, basename='my-products')
router.register(r'categories', CategoryViewSet, basename='categories')
router.register(r'customer-orders', CustomerOrderViewSet, basename='customer-orders')
router.register(r'seller-orders-router', SellerOrderViewSet, basename='seller-orders-router')
router.register(r'order-items', OrderItemViewSet, basename='order-items')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'payments', PaymentViewSet, basename='payments')   
router.register(r'cart-items', CartViewSet, basename='cart-items')
router.register(r'wishlists', WishlistViewSet, basename='wishlists')
router.register(r'reviews', ReviewViewSet, basename='reviews')
router.register(r'notifications', NotificationViewSet, basename='notifications')

urlpatterns = [
    # 1. AUTH & JWT
    path('register/', register, name='register'),
    path('login/', login, name='login'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # 2. PROFILE & DASHBOARD ENDPOINTS
    path('profile/', ProfileAPIView.as_view(), name='profile-root'),
    path('profile/<int:pk>/', ProfileAPIView.as_view(), name='profile-detail'), 
    path('dashboards/', SellerDashboardView.as_view(), name='seller-dashboard'), 
    path('vendor-onboard/', VendorOnboardView.as_view(), name='vendor-onboard'),
    
    # 3. SELLER ORDERS (Fixed: Removed duplicate 'api/v1/' prefix)
    path('seller-orders/', SellerOrderListView.as_view(), name='seller-orders-list'),
    path('seller-orders/statistics/', SellerOrderStatisticsView.as_view(), name='seller-orders-stats'),
    path('seller-orders/export/', SellerOrderExportView.as_view(), name='seller-orders-export'),
    path('seller-orders/<int:id>/', SellerOrderDetailView.as_view(), name='seller-orders-detail'),
    path('seller-orders/<int:id>/status/', SellerOrderStatusUpdateView.as_view(), name='seller-orders-status-update'),

    # 4. CART CUSTOM ACTIONS
    path('cart/', include([
        path('', CartViewSet.as_view({'get': 'list'}), name='cart-list'),
        path('add_item/', CartViewSet.as_view({'post': 'add_item'}), name='cart-add-item'),
        path('remove_item/', CartViewSet.as_view({'post': 'remove_item'}), name='cart-remove-item'),
        path('clear/', CartViewSet.as_view({'post': 'clear'}), name='cart-clear'),
    ])),

    # 5. CHECKOUT
    path('checkout/', OrderView.as_view(), name='order-checkout'),

    # 6. ROUTER URLS (Placed last to prevent matching static endpoints as dynamic params)
    path('', include(router.urls)),
]