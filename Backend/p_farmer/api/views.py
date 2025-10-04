# views.py
from rest_framework import viewsets, status, permissions, serializers
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.views import APIView
from rest_framework.status import *
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from .models import User
from .permissions import *


from .models import (
    Address, FarmerProfile, ConsumerProfile, Category,
    Product, ProductDetails, Cart, CartItem, Order, OrderItem,
    Payment, Review, Wishlist, Notification, DeliveryPerson, DeliveryStatus
)
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,AddressSerializer, FarmerProfileSerializer, ConsumerProfileSerializer,
    CategorySerializer, ProductSerializer, ProductDetailsSerializer, CartSerializer, CartItemSerializer,
    OrderSerializer, PaymentSerializer, ReviewSerializer, WishlistSerializer, NotificationSerializer,
    DeliveryPersonSerializer, DeliveryStatusSerializer
)

User = get_user_model()

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        user = self.user

        # add user info to response
        data['user'] = {
            'id': user.id,
            'email': user.email,
            'full_name': user.full_name,
            'role': user.role,
        }
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer



''' ------  register_user------- '''

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



''' ------  login_user-------'''
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    email = serializer.validated_data['email']
    password = serializer.validated_data['password']

    try:
        # get user by email
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({"detail": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

    if not user.check_password(password):
        return Response({"detail": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

    refresh = RefreshToken.for_user(user)
    data = {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'user': UserSerializer(user).data
    }
    return Response(data, status=status.HTTP_200_OK)


'''------Admin------'''

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def admin(request):
    ad = User.objects.filter(role='admin')
    serializer = UserSerializer(ad, many=True)
    return Response(serializer.data,status=HTTP_200_OK)


# -----------------
# ------Farmer------
# -----------------
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsFarmer])
def farmer(request):
    fa = User.objects.filter(role='farmer')
    serializer = UserSerializer(fa, many=True)
    return Response(serializer.data,status=HTTP_200_OK)


# -----------------
# ------Consumer------
# -----------------

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsConsumer])
def consumer(request):
    con = User.objects.all()
    serializer = UserSerializer(con, many=True)
    return Response(serializer.data, status=HTTP_200_OK)
    
# @api_view(['GET','PUT','DELETE'])
# def single_user(request, username):
#     try:
#         user = User.objects.get(username=username)
#     except:
#         return Response({"success": False, "error": "User Not found"}, status=HTTP_404_NOT_FOUND)
#     if request.method == 'GET':
#         serializer = UserSerializer(user)
#         return Response(serializer.data, status=HTTP_200_OK)
#     elif request.method == 'PUT':
#         serializer = UserSerializer(user, data=request.data)
#         if serializer.is_valid():
#             serializer.save()
#             return Response({"success": True, "message": "User updated."}, status=HTTP_200_OK)
#         return Response({"success": False, "error": "Something wrong..."}, status=HTTP_400_BAD_REQUEST)
#     elif request.method == 'DELETE':
#         user.delete()
#         return Response({"success": True, "message": "User deleted."}, status=HTTP_204_NO_CONTENT)

# -------------------------
# Permissions helpers
# -------------------------
class IsOwnerOrReadOnly(permissions.BasePermission):
    """Allow edits only to object owner (assumes model has 'user' or 'farmer')."""
    def has_object_permission(self, request, view, obj):
        # SAFE methods allowed
        if request.method in permissions.SAFE_METHODS:
            return True
        # check ownership
        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'farmer'):
            return obj.farmer == request.user
        return False

# -------------------------
# Registration endpoint
# -------------------------
class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        ser = RegisterSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        user = ser.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)

# -------------------------
# User endpoint (admin or owner)
# -------------------------
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        # allow create (register) through RegisterView; listing/editing require staff
        if self.action in ['list', 'destroy']:
            return [permissions.IsAdminUser()]
        return super().get_permissions()

# --------------------
#   profile
# --------------------

# GET profile by username

@api_view(['GET','PUT'])
@permission_classes([AllowAny])   # if you want only logged-in users
def profile_detail(request, userId):
    try:
        user = User.objects.get(id=userId)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    if request.method == 'GET':
        serializer = UserSerializer(user)
        return Response(serializer.data,status=HTTP_200_OK)

    if request.method == 'PUT':
        serializer = UserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=HTTP_201_CREATED)
        return Response(serializer.errors,status=HTTP_400_BAD_REQUEST)

# @api_view(['GET'])
# @permission_classes([IsAuthenticated])
# def profile_detail(request, username):
#     try:
#         user = User.objects.get(username=username)
#         serializer = UserSerializer(user)
#         return Response(serializer.data)
#     except User.DoesNotExist:
#         return Response({"error":"User not Fount"}, status=HTTP_404_NOT_FOUND)

# # -------------------------
# Category / Product viewsets
# -------------------------

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related('farmer', 'category').all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def perform_create(self, serializer):
        # set farmer to request.user if not provided
        farmer = self.request.user if self.request.user.role == 'farmer' else None
        serializer.save(farmer=farmer)


    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def verify(self, request, pk=None):
        # admins verify product or farmer can request verification
        product = self.get_object()
        if request.user.role not in ['admin']:
            return Response({"detail": "Only admin can verify products."}, status=status.HTTP_403_FORBIDDEN)
        product.is_verified = True
        product.save()
        # send notification to farmer
        Notification.objects.create(user=product.farmer, message=f"Your product '{product.name}' has been verified.")
        return Response({"detail": "Product verified."})


    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def add_review(self, request, pk=None):
        product = self.get_object()
        ser = ReviewSerializer(data={**request.data, "product_id": product.id})
        ser.is_valid(raise_exception=True)
        ser.validated_data['user'] = request.user
        ser.save(user=request.user)
        return Response({"detail": "Review added."}, status=status.HTTP_201_CREATED)


# -------------------------
# ProductDetails viewset
# -------------------------
class ProductDetailsViewSet(viewsets.ModelViewSet):
    queryset = ProductDetails.objects.all()
    serializer_class = ProductDetailsSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]


# -------------------------
# Cart & CartItem endpoints
# -------------------------
class CartViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        ser = CartSerializer(cart)
        return Response(ser.data)

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        """
        POST data:
        {
          "product_id": 1,
          "quantity": 2
        }
        """
        cart, _ = Cart.objects.get_or_create(user=request.user)
        product = get_object_or_404(Product, pk=request.data.get('product_id'))
        qty = int(request.data.get('quantity', 1))
        cart_item, created = CartItem.objects.get_or_create(cart=cart, product=product)
        if not created:
            cart_item.quantity += qty
        else:
            cart_item.quantity = qty
        cart_item.save()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart = get_object_or_404(Cart, user=request.user)
        product = get_object_or_404(Product, pk=request.data.get('product_id'))
        CartItem.objects.filter(cart=cart, product=product).delete()
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def clear(self, request):
        cart = get_object_or_404(Cart, user=request.user)
        cart.items.all().delete()
        return Response({"detail": "Cart cleared"})


# -------------------------
# Checkout -> create Order from Cart
# -------------------------
class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        """
        POST data:
        {
          "shipping_address_id": 2,
          "payment_method": "cod"  # cod/card/upi
        }
        """
        cart = get_object_or_404(Cart, user=request.user)
        if not cart.items.exists():
            return Response({"detail": "Cart is empty"}, status=status.HTTP_400_BAD_REQUEST)

        shipping_address = None
        if request.data.get('shipping_address_id'):
            shipping_address = get_object_or_404(Address, pk=request.data.get('shipping_address_id'), user=request.user)

        # create order
        order = Order.objects.create(user=request.user, shipping_address=shipping_address, status='pending')

        total = 0
        for item in cart.items.select_related('product').all():
            product = item.product
            price = product.discount_price if product.discount_price else product.price
            if product.stock < item.quantity:
                raise serializers.ValidationError({"detail": f"Not enough stock for {product.name}"})
            OrderItem.objects.create(order=order, product=product, quantity=item.quantity, price=price)
            # reduce stock
            product.stock -= item.quantity
            product.save()
            total += price * item.quantity

        order.total_amount = total
        order.save()

        # clear cart
        cart.items.all().delete()

        # create payment entry (pending)
        payment = Payment.objects.create(order=order, amount=order.total_amount, payment_method=request.data.get('payment_method', 'cod'), payment_status='pending')

        # Notify farmer(s) and user
        Notification.objects.create(user=request.user, message=f"Order {order.id} placed successfully.")
        # optionally notify each farmer (for multi-seller marketplaces you'd notify each product owner)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


# -------------------------
# Order ViewSet
# -------------------------
class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.prefetch_related('items').all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        # consumers see their orders; staff/admin see all
        if self.request.user.is_staff or self.request.user.role == 'admin':
            return Order.objects.all()
        return Order.objects.filter(user=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def change_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Order.STATUS_CHOICES):
            return Response({"detail": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)
        order.status = new_status
        order.save()
        Notification.objects.create(user=order.user, message=f"Your order {order.id} status changed to {new_status}")
        return Response(OrderSerializer(order).data)


# -------------------------
# Payment ViewSet
# -------------------------
class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        # In real world you will verify transaction with payment gateway
        ser = PaymentSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        payment = ser.save()
        return Response(PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def mark_completed(self, request, pk=None):
        payment = self.get_object()
        payment.payment_status = 'completed'
        payment.save()
        # update order status
        order = payment.order
        order.status = 'confirmed'
        order.save()
        Notification.objects.create(user=order.user, message=f"Payment received for Order {order.id}")
        return Response(PaymentSerializer(payment).data)


# -------------------------
# Reviews, Wishlist, Notifications
# -------------------------
class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.select_related('product', 'user').all()
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]


class WishlistViewSet(viewsets.ModelViewSet):
    queryset = Wishlist.objects.select_related('product', 'user').all()
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


# -------------------------
# Delivery
# -------------------------
class DeliveryPersonViewSet(viewsets.ModelViewSet):
    queryset = DeliveryPerson.objects.all()
    serializer_class = DeliveryPersonSerializer
    permission_classes = [permissions.IsAdminUser]


class DeliveryStatusViewSet(viewsets.ModelViewSet):
    queryset = DeliveryStatus.objects.select_related('order', 'delivery_person').all()
    serializer_class = DeliveryStatusSerializer
    permission_classes = [permissions.IsAdminUser]
