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
    CustomTokenObtainPairView,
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

router.register(r'user', UserViewSet, basename='user')
router.register(r'profiles', UserProfileViewSet, basename='profile-viewset')  # Unified profile dataset route
router.register(r'address', AddressViewSet, basename='address')
router.register(r'products', ProductViewSet, basename='products')
router.register(r'my-products', MyProductsViewSet, basename='my-products')    # ✅ FIXED: Registered the missing seller endpoint
router.register(r'categories', CategoryViewSet, basename='categories')
router.register(r'orders', CustomerOrderViewSet, basename='customer-orders')
router.register(r'seller-orders', SellerOrderViewSet, basename='seller-orders')
router.register(r'order_items', OrderItemViewSet, basename='order-items')
router.register(r'order', OrderViewSet, basename='order')
router.register(r'payments', PaymentViewSet, basename='payments')   
router.register(r'cart_items', CartViewSet, basename='cart-items')
router.register(r'wishlists', WishlistViewSet, basename='wishlists')
router.register(r'reviews', ReviewViewSet, basename='reviews')
router.register(r'notifications', NotificationViewSet, basename='notifications')

urlpatterns = [
    # 1. PROFILE (Placed at the top to prevent Router conflicts)
    path('profiles/', ProfileAPIView.as_view(), name='profile-root'),
    path('profiles/<int:pk>/', ProfileAPIView.as_view(), name='profile-detail'), 
    path('dashboards/', SellerDashboardView.as_view(), name='seller-dashboard'), 
    path('vendor-onboard/', VendorOnboardView.as_view(), name='vendor-onboard'),
    
    # 2. AUTH & JWT
    path('register/', register, name='register'),
    path('login/', login, name='login'),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # 3. ROUTER URLS (Explicit paths take priority)
    path('', include(router.urls)),

    # 5. CART
    path('cart/', include([
        path('', CartViewSet.as_view({ 'get': 'list' }), name='cart-list'),
        path('add_item/', CartViewSet.as_view({ 'post': 'add_item' }), name='cart-add-item'),
        path('remove_item/', CartViewSet.as_view({ 'post': 'remove_item' }), name='cart-remove-item'),
        path('clear/', CartViewSet.as_view({ 'post': 'clear' }), name='cart-clear'),
    ])),

    # 6. CHECKOUT
    path('order/', OrderView.as_view(), name='order-checkout'),
    path('api/v1/seller-orders/', SellerOrderListView.as_view(), name='seller-orders-list'),
    path('api/v1/seller-orders/statistics/', SellerOrderStatisticsView.as_view(), name='seller-orders-stats'),
    path('api/v1/seller-orders/export/', SellerOrderExportView.as_view(), name='seller-orders-export'),
    path('api/v1/seller-orders/<int:id>/', SellerOrderDetailView.as_view(), name='seller-orders-detail'),
    path('api/v1/seller-orders/<int:id>/status/', SellerOrderStatusUpdateView.as_view(), name='seller-orders-status-update'),
]