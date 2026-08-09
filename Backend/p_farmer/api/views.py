from rest_framework import viewsets, status, permissions, generics
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.http import HttpResponse
from io import BytesIO
import csv
from decimal import Decimal
from django.contrib.auth import get_user_model
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import MultiPartParser, FormParser
from django.db.models.functions import Coalesce
from django.db.models import Sum, Count, Case, When, IntegerField, DecimalField, F, Value, Q
from .models import (
    User, UserProfile, Address, Category, Product, ProductDetails, 
    Cart, CartItem, Order, OrderItem, Payment, Review, 
    Wishlist, Notification, DeliveryStatus, SellerRequest
)
from .serializers import (
    UserSerializer, FarmerProductSerializer, RegisterSerializer, LoginSerializer,
    AddressSerializer, UserProfileSerializer, CategorySerializer, ProductSerializer,
    ProductDetailSerializer, CartItemSerializer, CartSerializer, OrderItemSerializer, SellerOrderSerializer,
    OrderSerializer, PaymentSerializer, ReviewSerializer, CustomerOrderSerializer,
    WishlistSerializer, NotificationSerializer, DeliveryStatusSerializer,SellerOrderItemSerializer,
)
from .permissions import IsAdmin, IsSeller, IsUser, IsOwnerOrAdmin, IsOwnerOrReadOnly, IsSellerPermission

User = get_user_model()

# =====================================================================
# 1. JWT TOKEN SETUP
# =====================================================================
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        user = self.user
        data['user'] = {'id': user.id,'email': user.email,'full_name': user.full_name,'role': user.role,}
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


# =====================================================================
# 2. AUTHENTICATION ENDPOINTS
# =====================================================================
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    print("REQUEST DATA:", request.data)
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

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    email = serializer.validated_data['email']
    password = serializer.validated_data['password']

    try:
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

class SellerDashboardView(APIView):
    def get(self, request, *args, **kwargs):
        try:
            # Prepare the specific registry data layout your UI component loops over
            registry_data = [
                {
                    "id": 1,  # Maps to REGISTRY ID #1
                    "name": "nano",  # Maps to IDENTIFIER / NAME
                    "contact": "N/A",  # Maps to CONTACT DETAILS
                    "status": "ACTIVE CONNECTED"  # Maps to STATUS CHECK
                }
            ]
            
            # If you have real database metrics to pass along later, add them here
            payload = {
                "success": True,
                "registry": registry_data
            }
            
            return Response(payload, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response( 
                {"error": str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        

class VendorOnboardView(APIView):
    """
    Handles Seller Onboarding requests and status synchronization
    with the React client application.
    """
    permission_classes = [permissions.IsAuthenticated]
    # Enabled parsers to safely receive text inputs alongside file uploads
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request):
        """
        Fetches the current user's onboarding application status.
        React uses this to check if the user is PENDING, APPROVED, or REJECTED.
        """
        try:
            seller_request = SellerRequest.objects.get(user=request.user)
            return Response({
                "id": seller_request.id,
                "farm_name": seller_request.farm_name,
                "verification_status": seller_request.status,  # Synced field
                "created_at": seller_request.created_at
            }, status=status.HTTP_200_OK)
            
        except SellerRequest.DoesNotExist:
            # If no onboarding application exists yet, treat them as a clean normal user
            return Response({
                "verification_status": "NORMAL",
                "message": "No vendor onboarding application found."
            }, status=status.HTTP_200_OK)

    def post(self, request):
        """
        Receives onboarding applications submitted from the React Settings modal tray.
        """
        user = request.user

        # If the user is already an approved seller, protect the view from redundant submissions
        if hasattr(user, 'role') and user.role == 'vendor':
            return Response(
                {"error": "Your account has already been approved as a verified vendor account."},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Extract fields matching your React state submission parameters
        farm_name = request.data.get("seller_name") or request.data.get("farm_name")
        business_license = request.FILES.get("verification_document")

        if not farm_name:
            return Response(
                {"error": "Seller Name / Farm Name is a required parameter."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create a new onboarding record or update a previously REJECTED application state back to PENDING
        seller_request, created = SellerRequest.objects.get_or_create(user=user)
        
        seller_request.farm_name = farm_name
        seller_request.status = "PENDING"  # Reset status back to pending for admin evaluation
        
        if business_license:
            seller_request.business_license = business_license
            
        seller_request.save()

        return Response({
            "message": "Onboarding information received successfully. Pending administrative verification profile check.",
            "verification_status": seller_request.status
        }, status=status.HTTP_201_CREATED)
        
# =====================================================================
# 3. UNIFIED PROFILE ENGINE (Class-Based API View)
# =====================================================================
class ProfileAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @transaction.atomic
    def put(self, request):
        """Handles full profile updates."""
        return self._handle_update(request, partial=False)

    @transaction.atomic
    def patch(self, request, pk=None, *args, **kwargs):
        # 1. Fetch the specific profile using the 'pk' from the URL
        try:
            profile = UserProfile.objects.get(pk=pk)
        except UserProfile.DoesNotExist:
            return Response(
                {"error": "Profile not found."}, 
                status=status.HTTP_404_NOT_FOUND
            )

        # 2. Pass the instance, the incoming request data, and the context to the serializer
        serializer = UserProfileSerializer(
            instance=profile, 
            data=request.data, 
            partial=True,  # Crucial for PATCH requests
            context={'request': request}
        )

        # 3. Validate and save
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @transaction.atomic
    def delete(self, request):
        """FIXES THE ERRORS: Handles deleting/clearing out the user's address configuration."""
        user = request.user
        role = user.role.lower() if user.role else 'user'
        try:
            profile = UserProfile.objects.get(user=user)
            if role == 'seller' and profile.farm_address:
                profile.farm_address.delete()
                profile.farm_address = None
            elif role == 'user' and profile.preferred_delivery_address:
                profile.preferred_delivery_address.delete()
                profile.preferred_delivery_address = None
            profile.save()
            return Response({"detail": "Address removed successfully."}, status=status.HTTP_200_OK)
        except UserProfile.DoesNotExist:
            return Response({"detail": "Profile not found."}, status=status.HTTP_404_NOT_FOUND)

    def _handle_update(self, request, partial=False):
        user = request.user
        data = request.data
        role = user.role.lower() if user.role else 'user'

        # 1. Update core base user model fields safely
        if 'full_name' in data or 'fullName' in data:
            user.full_name = data.get('full_name') or data.get('fullName') or user.full_name
        if 'phone' in data:
            user.phone = data.get('phone', user.phone)
        user.save()

        # 2. Update consolidated UserProfile model attributes safely
        profile, _ = UserProfile.objects.get_or_create(user=user)
        if 'alternative_phone' in data:
            profile.alternative_phone = data.get('alternative_phone', profile.alternative_phone)

        # 3. Conditional role handling with safe attribute access
        if role == 'seller':
            profile.farm_name = data.get('farm_name', profile.farm_name)
            profile.farm_description = data.get('farm_description', profile.farm_description)
            
            address_data = data.get('farm_location') or data.get('farm_address')
            if address_data:
                # Direct field structural fallbacks for 'street_address' and alternative names
                street_val = address_data.get('address_line') or address_data.get('addressLine') or address_data.get('street_address')
                if street_val:
                    address_data['street_address'] = street_val

                if getattr(profile, 'farm_address', None):
                    addr_serializer = AddressSerializer(profile.farm_address, data=address_data, partial=partial)
                else:
                    addr_serializer = AddressSerializer(data=address_data, partial=partial)
                
                addr_serializer.is_valid(raise_exception=True)
                saved_address = addr_serializer.save(user=user)
                profile.farm_address = saved_address

        elif role == 'user':
            address_data = data.get('preferred_delivery_address')
            if address_data:
                # Direct field structural fallbacks for 'street_address' and alternative names
                street_val = address_data.get('address_line') or address_data.get('addressLine') or address_data.get('street_address')
                if street_val:
                    address_data['street_address'] = street_val

                if getattr(profile, 'preferred_delivery_address', None):
                    addr_serializer = AddressSerializer(profile.preferred_delivery_address, data=address_data, partial=partial)
                else:
                    addr_serializer = AddressSerializer(data=address_data, partial=partial)
                
                addr_serializer.is_valid(raise_exception=True)
                saved_address = addr_serializer.save(user=user)
                profile.preferred_delivery_address = saved_address

        elif role == 'delivery':
            profile.vehicle_type = data.get('vehicle_type', profile.vehicle_type)
            profile.vehicle_number = data.get('vehicle_number', profile.vehicle_number)
            profile.is_available = data.get('is_available', profile.is_available)
            profile.current_city = data.get('current_city', profile.current_city)

        profile.save()
        return Response(UserProfileSerializer(profile).data, status=status.HTTP_200_OK)

# =====================================================================
# 4. FUNCTION-BASED ROLE LOOKUPS (For Admin Panels)
# =====================================================================
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def admin(request):
    ad = User.objects.filter(role='admin')
    serializer = UserSerializer(ad, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsSeller])
def farmer(request):
    fa = User.objects.filter(role='seller')
    serializer = UserSerializer(fa, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsUser])
def consumer(request):
    con = User.objects.filter(role='user')
    serializer = UserSerializer(con, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

# =====================================================================
# 6. CORE USER & UNIFIED PROFILE DESK
# =====================================================================
class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet managing core system accounts. Safe actions remain protected.
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    # FIX: Ensure it doesn't restrict admin modifications
    permission_classes = [IsAuthenticated, IsAdminUser]

    def get_permissions(self):
        # 🛠️ TEMPORARY DEBUG BYPASS: Force list view to allow everything
        if self.action == 'list':
            return [permissions.AllowAny()]
            
        if self.action in ['destroy']:
            return [permissions.IsAdminUser()]
            
        return [permissions.IsAuthenticated()]

class UserProfileViewSet(viewsets.ModelViewSet):
    """
    Unified ViewSet managing your new profile engine data layer.
    """
    queryset = UserProfile.objects.select_related('user').all()
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user or user.is_anonymous:
            return UserProfile.objects.none()

        if user.is_staff or (hasattr(user, 'role') and user.role == 'admin'):
            return self.queryset
        return self.queryset.filter(user=user)


class AddressViewSet(viewsets.ModelViewSet):
    queryset = Address.objects.all()
    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return self.queryset
        return Address.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(
            user=self.request.user
        )

# ------------------------------------------------------------------
# CUSTOMER ORDER VIEWSET
# ------------------------------------------------------------------
class CustomerOrderViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CustomerOrderSerializer

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return Order.objects.none()

        return Order.objects.filter(user=user)\
            .select_related('user')\
            .prefetch_related('items__product')\
            .order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel_order(self, request, pk=None):
        order = self.get_object()

        if order.status.lower() not in ['pending', 'confirmed']:
            return Response(
                {"detail": "Order cannot be cancelled at this stage."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        reason = request.data.get('reason', '')
        order.status = 'cancelled'
        if hasattr(order, 'cancellation_reason'):
            order.cancellation_reason = reason
        order.save()

        return Response({"detail": "Order cancelled successfully."})

    @action(detail=False, methods=['get'], url_path='statistics')
    def statistics(self, request):
        try:
            qs = self.get_queryset()
            return Response({
                "total_purchases": qs.count(),
                "pending": qs.filter(status__iexact='pending').count(),
                "delivered": qs.filter(status__iexact='delivered').count(),
                "cancelled": qs.filter(status__iexact='cancelled').count(),
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Attempt to import openpyxl for Excel generation; fallback gracefully to CSV
try:
    import openpyxl
    OPENPYXL_AVAILABLE = True
except ImportError:
    OPENPYXL_AVAILABLE = False



# ------------------------------------------------------------------
# ORDER LIST VIEW
# ------------------------------------------------------------------
class SellerOrderListView(generics.ListAPIView):
    """
    GET /api/v1/seller/orders/
    Returns orders that contain products belonging to the logged-in seller.
    """
    serializer_class = OrderSerializer  
    permission_classes = [IsSellerPermission]

    def get_queryset(self):
        seller = self.request.user
        return Order.objects.filter(
            items__product__farmer=seller
        ).select_related('user').prefetch_related(
            'items__product'
        ).distinct().order_by('-created_at')


# ------------------------------------------------------------------
# ORDER DETAIL VIEW
# ------------------------------------------------------------------
class SellerOrderDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/seller/orders/{id}/
    Returns isolated details for a specific order.
    """
    serializer_class = SellerOrderSerializer
    permission_classes = [IsSellerPermission]
    lookup_field = 'id'

    def get_queryset(self):
        seller = self.request.user
        return Order.objects.filter(
            items__product__farmer=seller
        ).select_related('user').prefetch_related('items__product').distinct()


# ------------------------------------------------------------------
# ORDER STATUS UPDATE VIEW
# ------------------------------------------------------------------
class SellerOrderStatusUpdateView(APIView):
    """
    PATCH /api/v1/seller/orders/{id}/status/
    Updates the status of ONLY the logged-in seller's line items.
    """
    permission_classes = [IsSellerPermission]

    def patch(self, request, id):
        seller = request.user
        new_status = request.data.get('status')

        if not new_status:
            return Response({"detail": "Status field is required."}, status=status.HTTP_400_BAD_REQUEST)

        # Multi-vendor isolation check: update only items owned by this seller
        items_to_update = OrderItem.objects.filter(order_id=id, product__farmer=seller)
        
        if not items_to_update.exists():
            return Response(
                {"detail": "No items found for this seller in the specified order."}, 
                status=status.HTTP_404_NOT_FOUND
            )

        # Field resolution for status
        if hasattr(OrderItem, 'item_status'):
            updated_count = items_to_update.update(item_status=new_status)
        else:
            updated_count = items_to_update.update(status=new_status)

        return Response({
            "message": f"Successfully updated {updated_count} item(s) status to '{new_status}'."
        }, status=status.HTTP_200_OK)


# ------------------------------------------------------------------
# STATISTICS VIEW
# ------------------------------------------------------------------
class SellerOrderStatisticsView(APIView):
    """
    GET /api/v1/seller/orders/statistics/
    Returns dashboard metrics aggregated directly in SQL for performance.
    """
    permission_classes = [IsSellerPermission]

    def get(self, request):
        seller = request.user
        items = OrderItem.objects.filter(product__farmer=seller)

        # Dynamic status field handling
        status_field = 'item_status' if hasattr(OrderItem, 'item_status') else 'status'
        price_field = F('price') if hasattr(OrderItem, 'price') else (
            F('unit_price') if hasattr(OrderItem, 'unit_price') else F('product__price')
        )

        # Status count aggregations
        status_counts = items.aggregate(
            total_orders=Count('order', distinct=True),
            pending=Count('id', filter=Q(**{f"{status_field}__iexact": 'pending'})),
            confirmed=Count('id', filter=Q(**{f"{status_field}__iexact": 'accepted'}) | Q(**{f"{status_field}__iexact": 'confirmed'})),
            processing=Count('id', filter=Q(**{f"{status_field}__iexact": 'processing'})),
            packed=Count('id', filter=Q(**{f"{status_field}__iexact": 'packed'})),
            ready_for_dispatch=Count('id', filter=Q(**{f"{status_field}__iexact": 'ready_for_dispatch'})),
            out_for_delivery=Count('id', filter=Q(**{f"{status_field}__iexact": 'out_for_delivery'})),
            delivered=Count('id', filter=Q(**{f"{status_field}__iexact": 'delivered'})),
            cancelled=Count('id', filter=Q(**{f"{status_field}__iexact": 'cancelled'})),
            returned=Count('id', filter=Q(**{f"{status_field}__iexact": 'returned'})),
        )

        # Pure database revenue aggregation (excluding cancelled items)
        revenue_query = items.exclude(**{f"{status_field}__iexact": 'cancelled'}).aggregate(
            total_revenue=Coalesce(
                Sum(price_field * F('quantity'), output_field=DecimalField(max_digits=12, decimal_places=2)),
                Value(0.00, output_field=DecimalField())
            )
        )

        stats = {
            **status_counts,
            "total_revenue": float(revenue_query['total_revenue'])
        }

        return Response(stats, status=status.HTTP_200_OK)


# ------------------------------------------------------------------
# EXPORT ORDERS VIEW (EXCEL / CSV)
# ------------------------------------------------------------------
class SellerOrderExportView(APIView):
    """
    GET /api/v1/seller/orders/export/
    Downloads seller's orders in Excel (.xlsx) or CSV format.
    """
    permission_classes = [IsSellerPermission]

    def get(self, request):
        seller = request.user
        items = OrderItem.objects.filter(
            product__farmer=seller
        ).select_related('order', 'order__user', 'product').order_by('-order__created_at')

        status_field = 'item_status' if hasattr(OrderItem, 'item_status') else 'status'
        price_field = 'price' if hasattr(OrderItem, 'price') else ('unit_price' if hasattr(OrderItem, 'unit_price') else 'product__price')

        headers = [
            "Order ID", "Customer Name", "Customer Phone", "Date", 
            "Product Name", "Quantity", "Unit Price (₹)", "Subtotal (₹)", 
            "Item Status", "Payment Method"
        ]

        # Render Excel if openpyxl is installed
        if OPENPYXL_AVAILABLE:
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Orders Received"
            ws.append(headers)

            for item in items:
                u_price = getattr(item, price_field, getattr(item.product, 'price', 0))
                subtotal = item.quantity * u_price
                curr_status = getattr(item, status_field, 'N/A')
                cust_phone = getattr(item.order.user, 'phone_number', getattr(item.order.user, 'phone', 'N/A'))

                ws.append([
                    f"#{item.order.id}",
                    item.order.user.get_full_name() or item.order.user.username,
                    str(cust_phone),
                    item.order.created_at.strftime("%Y-%m-%d %H:%M"),
                    item.product.name,
                    item.quantity,
                    float(u_price),
                    float(subtotal),
                    curr_status.replace('_', ' ').title(),
                    getattr(item.order, 'payment_method', 'COD')
                ])

            buffer = BytesIO()
            wb.save(buffer)
            buffer.seek(0)

            response = HttpResponse(
                buffer.getvalue(),
                content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            )
            response['Content-Disposition'] = 'attachment; filename="seller_orders.xlsx"'
            return response

        # Fallback to standard CSV output
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="seller_orders.csv"'
        writer = csv.writer(response)
        writer.writerow(headers)

        for item in items:
            u_price = getattr(item, price_field, getattr(item.product, 'price', 0))
            subtotal = item.quantity * u_price
            curr_status = getattr(item, status_field, 'N/A')
            cust_phone = getattr(item.order.user, 'phone_number', getattr(item.order.user, 'phone', 'N/A'))

            writer.writerow([
                f"#{item.order.id}",
                item.order.user.get_full_name() or item.order.user.username,
                str(cust_phone),
                item.order.created_at.strftime("%Y-%m-%d %H:%M"),
                item.product.name,
                item.quantity,
                float(u_price),
                float(subtotal),
                curr_status.replace('_', ' ').title(),
                getattr(item.order, 'payment_method', 'COD')
            ])

        return response

# ------------------------------------------------------------------
# SELLER / VENDOR ORDER VIEWSET
# ------------------------------------------------------------------
class SellerOrderViewSet(viewsets.ModelViewSet):
    """
    Handles Vendor Sales ('Orders Received').
    Strict Security: Sellers ONLY query OrderItems for products where product.farmer == request.user.
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SellerOrderItemSerializer

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return OrderItem.objects.none()

        return OrderItem.objects.filter(
            product__farmer=user
        ).select_related('order', 'product', 'order__user').order_by('-order__created_at')

    @action(detail=True, methods=['patch'], url_path='status')
    def update_status(self, request, pk=None):
        """Allows seller to update fulfillment status of their own order item."""
        order_item = self.get_object()
        new_status = request.data.get('status')
        reason = request.data.get('reason', '')

        if not new_status:
            return Response({"detail": "Status field is required."}, status=status.HTTP_400_BAD_REQUEST)

        # Handle either field name safely
        if hasattr(order_item, 'item_status'):
            order_item.item_status = new_status
        else:
            order_item.status = new_status

        if hasattr(order_item, 'cancellation_reason') and reason:
            order_item.cancellation_reason = reason

        order_item.save()

        return Response({"detail": f"Item status updated to {new_status} successfully."})

    @action(detail=False, methods=['get'], url_path='statistics')
    def statistics(self, request):
        """Optimized vendor sales metrics computed safely in DB queries."""
        try:
            qs = self.get_queryset()

            # Dynamic status field lookup (item_status or status)
            status_field = 'item_status' if hasattr(OrderItem, 'item_status') else 'status'

            metrics = qs.aggregate(
                total_items=Count('id'),
                pending=Count(Case(When(**{f"{status_field}__iexact": 'pending'}, then=1), output_field=IntegerField())),
                processing=Count(Case(When(**{f"{status_field}__iexact": 'processing'}, then=1), output_field=IntegerField())),
                out_for_delivery=Count(Case(When(**{f"{status_field}__iexact": 'out_for_delivery'}, then=1), output_field=IntegerField())),
                delivered=Count(Case(When(**{f"{status_field}__iexact": 'delivered'}, then=1), output_field=IntegerField()))
            )

            # Determine price field dynamically
            if hasattr(OrderItem, 'price'):
                price_field = F('price')
            elif hasattr(OrderItem, 'unit_price'):
                price_field = F('unit_price')
            else:
                price_field = F('product__price')

            # Calculate total revenue only for delivered items
            delivered_qs = qs.filter(**{f"{status_field}__iexact": 'delivered'})
            revenue_data = delivered_qs.aggregate(
                total=Coalesce(
                    Sum(
                        price_field * F('quantity'), 
                        output_field=DecimalField(max_digits=12, decimal_places=2)
                    ),
                    Value(0.0, output_field=DecimalField())
                )
            )

            metrics['total_revenue'] = float(revenue_data['total'])
            return Response(metrics, status=status.HTTP_200_OK)

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class MyProductsViewSet(viewsets.ModelViewSet):
    serializer_class = FarmerProductSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return Product.objects.none()
        # Admin/staff can see all products
        if user.is_staff:
            return Product.objects.all().order_by("-created_at")
        # Seller can see ONLY their own products
        return Product.objects.filter(
            seller=user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        # Automatically assign logged-in seller
        serializer.save(
            seller=self.request.user
        )
    @action(
        detail=False,
        methods=["get"],
        url_path="dashboard-metrics"
    )
    def dashboard_metrics(self, request, *args, **kwargs):
        user = request.user
        if not user or not user.is_authenticated:
            return Response(
                {
                    "detail": "Authentication credentials were not provided."
                },
                status=status.HTTP_401_UNAUTHORIZED
            )
        if user.is_staff:
            user_products = Product.objects.all()

            delivered_items = OrderItem.objects.filter(
                order__status__iexact="delivered"
            )
        else:
            user_products = Product.objects.filter(
                seller=user
            )
            delivered_items = OrderItem.objects.filter(
                product__seller=user,
                order__status__iexact="delivered"
            )
        total_products = user_products.count()
        active_stock = user_products.aggregate(
            total_stock=Coalesce(
                Sum("stock"),
                0
            )
        )["total_stock"]
        total_revenue = delivered_items.aggregate(
            total=Coalesce(
                Sum(
                    F("price") * F("quantity"),
                    output_field=DecimalField(
                        max_digits=12,
                        decimal_places=2
                    )
                ),
                Value(
                    Decimal("0.00"),
                    output_field=DecimalField(
                        max_digits=12,
                        decimal_places=2
                    )
                )
            )
        )["total"]
        return Response(
            {
                "total_products": total_products,
                "active_stock": active_stock,
                "total_revenue": float(total_revenue or 0),
            },
            status=status.HTTP_200_OK
        )


# =====================================================================
# 7. MARKETPLACE VIEWSETS
# =====================================================================
class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class ProductViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductSerializer

    def get_queryset(self):
        # Safely prefetch relational fields ('seller' and 'details')
        queryset = Product.objects.select_related("seller", "details").all()

        # 1. Filter products for the logged-in seller/farmer in dashboard
        if self.request.query_params.get("dashboard") == "true" and self.request.user.is_authenticated:
            queryset = queryset.filter(seller=self.request.user)

        # 2. Category filtering (?category=Fruits)
        category_param = self.request.query_params.get("category")
        if category_param:
            queryset = queryset.filter(category__icontains=category_param)

        # 3. Search query (?search=tomato)
        search_query = self.request.query_params.get("search")
        if search_query:
            queryset = queryset.filter(
                Q(name__icontains=search_query) | Q(description__icontains=search_query)
            )

        return queryset.order_by("-created_at")

    def perform_create(self, serializer):
        category_name = self.request.data.get("category_name") or self.request.data.get("category")
        
        save_kwargs = {"seller": self.request.user}
        if category_name:
            save_kwargs["category"] = category_name  # Expects string based on model definition

        serializer.save(**save_kwargs)

    def perform_update(self, serializer):
        category_name = self.request.data.get("category_name") or self.request.data.get("category")
        if category_name:
            serializer.save(category=category_name)
        else:
            serializer.save()

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def verify(self, request, pk=None):
        product = self.get_object()

        # Verify admin access across different custom User model attributes
        is_admin = (
            getattr(request.user, 'is_staff', False) or 
            getattr(request.user, 'role', None) == 'admin' or 
            getattr(request.user, 'user_type', None) == 'admin'
        )

        if not is_admin:
            return Response(
                {"detail": "Only admins can verify products."}, 
                status=status.HTTP_403_FORBIDDEN
            )

        product.is_verified = True
        product.save()

        # Send notification to seller
        if product.seller:
            try:
                Notification.objects.create(
                    user=product.seller,
                    message=f"Your product '{product.name}' has been verified."
                )
            except Exception:
                pass  # Avoid failure if Notification schema differs

        return Response({"detail": "Product verified successfully."}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def add_review(self, request, pk=None):
        product = self.get_object()
        serializer = ReviewSerializer(data={**request.data, "product_id": product.id})
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response({"detail": "Review added successfully."}, status=status.HTTP_201_CREATED)
    
# =====================================================================
# 8. CART & LOGISTICS MANAGEMENT
# =====================================================================
class CartViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = CartSerializer

    def get_queryset(self):
        # Prefetch items and associated products to avoid N+1 queries
        return Cart.objects.filter(user=self.request.user).prefetch_related('items__product')

    def list(self, request, *args, **kwargs):
        cart, _ = Cart.objects.prefetch_related('items__product').get_or_create(user=request.user)
        serializer = self.get_serializer(cart)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='add_item')
    @transaction.atomic
    def add_item(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        product_id = request.data.get('product_id')

        try:
            quantity = int(request.data.get('quantity', 1))
        except (ValueError, TypeError):
            return Response({"error": "Invalid quantity provided."}, status=status.HTTP_400_BAD_REQUEST)

        if not product_id:
            return Response({"error": "product_id is required."}, status=status.HTTP_400_BAD_REQUEST)

        product = get_object_or_404(Product, pk=product_id)

        # Get or create item inside this cart
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart, 
            product=product,
            defaults={'quantity': max(1, quantity)}
        )

        if not created:
            new_qty = cart_item.quantity + quantity
            if new_qty < 1:
                # If quantity goes below 1, remove item from cart
                cart_item.delete()
            else:
                cart_item.quantity = new_qty
                cart_item.save()

        # Re-fetch cart with prefetch for clean response
        cart = Cart.objects.prefetch_related('items__product').get(id=cart.id)
        serializer = self.get_serializer(cart)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='remove_item')
    @transaction.atomic
    def remove_item(self, request):
        product_id = request.data.get("product_id")
        if not product_id:
            return Response({"error": "product_id is required."}, status=status.HTTP_400_BAD_REQUEST)

        cart = get_object_or_404(Cart, user=request.user)
        cart.items.filter(product_id=product_id).delete()

        cart = Cart.objects.prefetch_related('items__product').get(id=cart.id)
        return Response(self.get_serializer(cart).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='clear')
    @transaction.atomic
    def clear(self, request):
        cart = get_object_or_404(Cart, user=request.user)
        cart.items.all().delete()
        return Response({"detail": "Cart cleared successfully"}, status=status.HTTP_200_OK)
    
# =====================================================================
# 9. CHECKOUT, ORDERS & FINANCIALS
# =====================================================================
class OrderView(APIView):
    permission_classes = [IsAuthenticated]
    @transaction.atomic
    def post(self, request):
        cart = get_object_or_404(Cart, user=request.user)
        if not cart.cartitem_set.exists():
            return Response({"detail": "Cart is empty"},status=400)
        serializer = OrderSerializer(data=request.data,context={"request": request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save(user=request.user,status="pending")
        total = 0
        for item in cart.cartitem_set.select_related("product"):
            product = item.product
            price = (
                product.discount_price
                if product.discount_price
                else product.price
            )
            if product.stock < item.quantity:
                return Response({"detail" : f"Not enough stock for {product.name}"},status=400)
            OrderItem.objects.create(order=order,product=product,quantity=item.quantity,price=price)
            product.stock -= item.quantity
            product.save()
            total += price * item.quantity
        order.total_amount = total
        order.save()
        Payment.objects.create(order=order, amount=total, payment_method=request.data.get("payment_method","COD"),payment_status="pending")
        cart.cartitem_set.all().delete()
        Notification.objects.create(user=request.user,message=f"Order {order.id} placed")
        return Response(OrderSerializer(order).data,status=201)   

# class OrderView(APIView):
#     permission_classes = [IsAuthenticated]
#     @transaction.atomic
#     def post(self, request):
#         cart = get_object_or_404(Cart, user=request.user)
#         if not cart.cartitem_set.exists():
#             return Response({"detail": "Cart is empty"},status=400)
#         serializer = OrderSerializer(data=request.data,context={"request": request})
#         serializer.is_valid(raise_exception=True)
#         order = serializer.save(user=request.user,status="pending")
#         total = 0
#         for item in cart.cartitem_set.select_related("product"):
#             product = item.product
#             price = (
#                 product.discount_price
#                 if product.discount_price
#                 else product.price
#             )
#             if product.stock < item.quantity:
#                 return Response({"detail" : f"Not enough stock for {product.name}"},status=400)
#             OrderItem.objects.create(order=order,product=product,quantity=item.quantity,price=price)
#             product.stock -= item.quantity
#             product.save()
#             total += price * item.quantity
#         order.total_amount = total
#         order.save()
#         Payment.objects.create(order=order, amount=total, payment_method=request.data.get("payment_method","COD"),payment_status="pending")
#         cart.cartitem_set.all().delete()
#         Notification.objects.create(user=request.user,message=f"Order {order.id} placed")
#         return Response(OrderSerializer(order).data,status=201)   

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated,IsOwnerOrReadOnly]
    queryset = (Order.objects.all())
    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Order.objects.none()
        queryset = ( Order.objects.filter(user=user).prefetch_related('items','items__product').order_by('-created_at'))
        return queryset
    def perform_create(self,serializer):
        serializer.save(user=self.request.user)
    @action(detail=True,methods=['post'],permission_classes=[permissions.IsAdminUser])
    def change_status(self,request,pk=None):
        order = self.get_object()
        new_status = (request.data.get('status'))
        if (new_status not in dict( Order.STATUS_CHOICES)):
            return Response({"detail":"Invalid status"},status=status.HTTP_400_BAD_REQUEST)
        order.status = (new_status)
        order.save()
        Notification.objects.create(user=order.user,message=f"Order {order.id} "f"updated to "f"{new_status}")
        return Response(OrderSerializer(order).data,status=status.HTTP_200_OK)

class OrderItemViewSet(viewsets.ModelViewSet):
    queryset = OrderItem.objects.all()
    serializer_class = OrderItemSerializer 
    permission_classes = [permissions.IsAuthenticated]

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        ser = PaymentSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        payment = ser.save()
        return Response(PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def mark_completed(self, request, pk=None):
        payment = self.get_object()
        payment.payment_status = 'completed'
        payment.save()
        order = payment.order
        order.status = 'confirmed'
        order.save()
        Notification.objects.create(user=order.user, message=f"Payment received for Order {order.id}")
        return Response(PaymentSerializer(payment).data, status=status.HTTP_200_OK)


# =====================================================================
# 10. SOCIAL MATRIX & REVIEWS
# =====================================================================
class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.select_related('product', 'user').all()
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_serializer_context(self):
        return {'request': self.request}


class WishlistViewSet(viewsets.ModelViewSet):
    queryset = Wishlist.objects.select_related('product', 'user').all()
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user or user.is_anonymous:
            return Wishlist.objects.none()
        return Wishlist.objects.filter(user=user)


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user or user.is_anonymous:
            return Notification.objects.none()
        return Notification.objects.filter(user=user)


# =====================================================================
# 11. SYSTEM LOGISTICS MAPPING
# =====================================================================
class DeliveryStatusViewSet(viewsets.ModelViewSet):
    queryset = DeliveryStatus.objects.select_related('order', 'delivery_person').all()
    serializer_class = DeliveryStatusSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user or user.is_anonymous:
            return DeliveryStatus.objects.none()

        if user.is_staff or user.role == 'admin':
            return self.queryset
        if user.role == 'delivery':
            return self.queryset.filter(delivery_person__user=user)
        return self.queryset.filter(order__user=user)