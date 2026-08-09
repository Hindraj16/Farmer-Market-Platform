from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db.models import Sum
from rest_framework import serializers

from .models import (
    User, UserProfile, Address, Category, 
    Product, ProductDetails, Cart, CartItem, 
    Order, OrderItem, Payment, Review, 
    Wishlist, Notification, DeliveryStatus
)

User = get_user_model()

# =====================================================================
# 1. AUTHENTICATION SERIALIZERS
# =====================================================================
class UserSerializer(serializers.ModelSerializer):
    user_permissions = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field='codename'
    )

    class Meta:
        model = User
        fields = [
            'id', 'full_name', 'email', 'phone', 'role', 
            'is_active', 'is_staff', 'is_superuser', 
            'date_joined', 'last_login', 'user_permissions'
        ]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ['email', 'full_name', 'phone', 'role', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            full_name=validated_data.get('full_name', ''),
            phone=validated_data.get('phone', ''),
            role=validated_data.get('role', 'user')
        )
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True)


# =====================================================================
# 2. CORE ADDRESS & PROFILE SERIALIZERS
# =====================================================================
class AddressSerializer(serializers.ModelSerializer):
    # Field mapping to model attribute 'addressLine'
    addressLine = serializers.CharField(required=False)
    address_line = serializers.CharField(source='addressLine', required=False)

    class Meta:
        model = Address
        fields = [
            "id",
            "full_name",
            "phone",
            "addressLine",
            "address_line",
            "taluka",
            "district",
            "state",
            "pincode",
        ]
        read_only_fields = ["user"]

    def validate(self, attrs):
        # Ensure at least one address line format is supplied during creation/update
        if not attrs.get('addressLine'):
            raise serializers.ValidationError({"address_line": "This field is required."})
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    farm_location = AddressSerializer(source='farm_address', required=False, allow_null=True)
    preferred_delivery_address = AddressSerializer(required=False, allow_null=True)
    
    full_name = serializers.CharField(source='user.full_name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    phone = serializers.CharField(source='user.phone', read_only=True)
    role = serializers.CharField(source='user.role', read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'full_name', 'email', 'phone', 'role',
            'alternative_phone', 'farm_name', 'farm_description',
            'farm_location', 'preferred_delivery_address',
            'vehicle_type', 'vehicle_number', 'is_available', 'current_city'
        ]

    def update(self, instance, validated_data):
        request = self.context.get('request')
        user = request.user if request else instance.user
        raw_data = request.data if request else {}

        farm_address_data = validated_data.pop('farm_address', None)
        if not farm_address_data and isinstance(raw_data.get('farm_location'), dict):
            farm_address_data = raw_data.get('farm_location')

        delivery_address_data = validated_data.pop('preferred_delivery_address', None)
        if not delivery_address_data and isinstance(raw_data.get('preferred_delivery_address'), dict):
            delivery_address_data = raw_data.get('preferred_delivery_address')

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        def save_address_fields(address_obj, data):
            if not isinstance(data, dict):
                return
            
            address_obj.full_name = data.get('full_name', data.get('fullName', address_obj.full_name))
            address_obj.phone = data.get('phone', address_obj.phone)
            
            street_value = data.get('address_line', data.get('addressLine', data.get('street_address')))
            if street_value is not None:
                address_obj.addressLine = street_value

            address_obj.taluka = data.get('taluka', address_obj.taluka)
            address_obj.district = data.get('district', address_obj.district)
            address_obj.state = data.get('state', address_obj.state)
            address_obj.pincode = data.get('pincode', address_obj.pincode)
            address_obj.save()

        if farm_address_data:
            if instance.farm_address:
                save_address_fields(instance.farm_address, farm_address_data)
            else:
                new_address = Address.objects.create(user=user)
                save_address_fields(new_address, farm_address_data)
                instance.farm_address = new_address

        if delivery_address_data:
            if instance.preferred_delivery_address:
                save_address_fields(instance.preferred_delivery_address, delivery_address_data)
            else:
                new_address = Address.objects.create(user=user)
                save_address_fields(new_address, delivery_address_data)
                instance.preferred_delivery_address = new_address

        instance.save()
        return instance

class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')
    product_image = serializers.ImageField(source='product.image', read_only=True)
    farmer_id = serializers.ReadOnlyField(source='product.farmer_id', default=None)
    seller_name = serializers.CharField(source='product.farmer.get_full_name', read_only=True)
    subtotal = serializers.SerializerMethodField()
    
    # Safely pull status from the parent Order model
    status = serializers.ReadOnlyField(source='order.status')

    class Meta:
        model = OrderItem
        fields = [
            'id', 
            'product', 
            'product_name', 
            'product_image', 
            'seller_name',
            'quantity', 
            'price', 
            'subtotal', 
            'farmer_id',
            'status'
        ]
        read_only_fields = ['id']

    def get_subtotal(self, obj):
        if hasattr(obj, 'subtotal'):
            val = getattr(obj, 'subtotal')
            return val() if callable(val) else val
        
        price = getattr(obj, 'price', 0) or 0
        quantity = getattr(obj, 'quantity', 0) or 0
        return price * quantity
    
class CustomerOrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 
            'user', 
            'status', 
            'total_amount', 
            'shipping_address',
            'items', 
            'created_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'status']

    def create(self, validated_data):
        user = self.context['request'].user
        
        cart = Cart.objects.filter(user=user).first()
        if not cart or not cart.items.exists():
            raise serializers.ValidationError({"detail": "Your cart is empty."})

        order = Order.objects.create(
            user=user,
            total_amount=validated_data.get('total_amount', 0),
            shipping_address=validated_data.get('shipping_address', None),
            status='pending'
        )

        order_items = [
            OrderItem(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=getattr(item.product, 'price', 0)
            ) for item in cart.items.all()
        ]
        OrderItem.objects.bulk_create(order_items)
        cart.items.all().delete()

        return order

class SellerOrderItemSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(source='order.id', read_only=True)
    order_date = serializers.DateTimeField(source='order.created_at', read_only=True)
    customer_name = serializers.SerializerMethodField()
    customer_email = serializers.SerializerMethodField()
    shipping_address = serializers.SerializerMethodField()
    
    product_name = serializers.CharField(source='product.name', read_only=True, default="Unknown Product")
    product_image = serializers.ImageField(source='product.image', read_only=True, default=None)
    status = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()
    
    # ✅ FIX: Safe method field so it won't crash if field doesn't exist on OrderItem model
    cancellation_reason = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            'id', 'order_id', 'order_date', 'customer_name', 'customer_email',
            'shipping_address', 'product', 'product_name', 'product_image',
            'price', 'quantity', 'subtotal', 'status', 'cancellation_reason'
        ]

    def get_cancellation_reason(self, obj):
        """Safely gets cancellation reason from OrderItem or parent Order."""
        if hasattr(obj, 'cancellation_reason'):
            return obj.cancellation_reason
        if hasattr(obj, 'order') and hasattr(obj.order, 'cancellation_reason'):
            return obj.order.cancellation_reason
        return ""

    def get_customer_name(self, obj):
        user = getattr(getattr(obj, 'order', None), 'user', None)
        if not user:
            return "Customer"
        full_name = user.get_full_name()
        return full_name if full_name and full_name.strip() else user.username

    def get_customer_email(self, obj):
        user = getattr(getattr(obj, 'order', None), 'user', None)
        return getattr(user, 'email', 'N/A')

    def get_shipping_address(self, obj):
        order = getattr(obj, 'order', None)
        if not order:
            return "N/A"
            
        addr = getattr(order, 'shipping_address', None)
        if addr:
            if isinstance(addr, str):
                return addr
            parts = [
                getattr(addr, 'house_no', ''), getattr(addr, 'street', ''),
                getattr(addr, 'village', ''), getattr(addr, 'city', ''),
                getattr(addr, 'state', ''), getattr(addr, 'pin_code', '')
            ]
            clean = [str(p).strip() for p in parts if p]
            return ", ".join(clean) if clean else str(addr)

        parts = [
            getattr(order, 'house_no', ''), getattr(order, 'street', ''),
            getattr(order, 'village', ''), getattr(order, 'city', ''),
            getattr(order, 'state', ''), getattr(order, 'pin_code', '')
        ]
        clean = [str(p).strip() for p in parts if p]
        return ", ".join(clean) if clean else "No Address Provided"

    def get_status(self, obj):
        return getattr(obj, 'item_status', getattr(obj, 'status', getattr(getattr(obj, 'order', None), 'status', 'pending')))

    def get_subtotal(self, obj):
        if hasattr(obj, 'subtotal'):
            val = getattr(obj, 'subtotal')
            return float(val() if callable(val) else val)
        price = getattr(obj, 'price', 0) or 0
        quantity = getattr(obj, 'quantity', 0) or 0
        return float(price * quantity)


class SellerOrderSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    customer_phone = serializers.SerializerMethodField()
    customer_email = serializers.SerializerMethodField()
    seller_items = serializers.SerializerMethodField()
    seller_total = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'customer_name', 'customer_phone', 'customer_email', 'created_at',
            'seller_items', 'seller_total'
        ]

    def _get_seller_items_queryset(self, obj):
        request = self.context.get('request')
        if not request or not getattr(request, 'user', None) or not request.user.is_authenticated:
            return obj.items.none()
        return obj.items.filter(product__farmer=request.user)

    def get_customer_name(self, obj):
        user = getattr(obj, 'user', None)
        if not user:
            return "Customer"
        full_name = user.get_full_name()
        return full_name if full_name and full_name.strip() else user.username

    def get_customer_phone(self, obj):
        user = getattr(obj, 'user', None)
        if not user:
            return "N/A"
        return getattr(user, 'phone_number', getattr(user, 'phone', 'N/A'))

    def get_customer_email(self, obj):
        user = getattr(obj, 'user', None)
        return getattr(user, 'email', 'N/A')

    def get_seller_items(self, obj):
        items = self._get_seller_items_queryset(obj)
        return SellerOrderItemSerializer(items, many=True, context=self.context).data

    def get_seller_total(self, obj):
        items = self._get_seller_items_queryset(obj)
        total = 0
        for item in items:
            if getattr(item, 'item_status', '') != 'cancelled':
                val = getattr(item, 'subtotal', None)
                if callable(val):
                    total += val()
                elif val is not None:
                    total += val
                else:
                    total += (getattr(item, 'price', 0) or 0) * (getattr(item, 'quantity', 0) or 0)
        return float(total)

# =====================================================================
# 3. SELLER DASHBOARD & PRODUCT SERIALIZERS
# =====================================================================
class FarmerProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default='')
    seller_name = serializers.SerializerMethodField()
    sold_quantity = serializers.SerializerMethodField()
    total_sales = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'category_name', 'price', 'unit', 
            'stock', 'sold_quantity', 'total_sales', 
            'status', 'image', 'seller_name'
        ]

    def get_seller_name(self, obj):
        user = getattr(obj, 'farmer', None) or getattr(obj, 'seller', None)
        if not user:
            return "Local Producer"
        full_name = user.get_full_name()
        return full_name if full_name and full_name.strip() else user.username

    def get_sold_quantity(self, obj):
        try:
            result = OrderItem.objects.filter(
                product=obj,
                order__status='delivered'
            ).aggregate(total_sol=Sum('quantity'))
            return result['total_sol'] or 0
        except Exception:
            return 0

    def get_total_sales(self, obj):
        sold_qty = self.get_sold_quantity(obj)
        price = getattr(obj, 'discount_price', None) or getattr(obj, 'price', 0)
        return float(sold_qty * price)

    def get_status(self, obj):
        stock = getattr(obj, 'stock', 0) or 0
        is_avail = getattr(obj, 'available', getattr(obj, 'is_available', True))
        return "Active" if stock > 0 and is_avail else "Out of Stock"


class CategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'parent', 'subcategories']

    def get_subcategories(self, obj):
        try:
            children = obj.subcategories.all()
            return CategorySerializer(children, many=True).data
        except Exception:
            return []


# =====================================================================
# 3. PRODUCT SERIALIZERS
# =====================================================================
class ProductSerializer(serializers.ModelSerializer):
    category = serializers.SerializerMethodField()
    seller_name = serializers.SerializerMethodField()
    farmer_name = serializers.SerializerMethodField()
    farm_location = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    organic = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "description",
            "price",
            "stock",
            "unit",
            "organic",
            "category",
            "seller_name",
            "farmer_name",
            "farm_location",
            "delivery_status",
            "shelf_life",
            "image",
            "created_at",
        ]

    def get_category(self, obj):
        return obj.category or "General Produce"

    def get_seller_name(self, obj):
        seller = getattr(obj, "seller", None)

        if seller:
            full_name = ""

            if hasattr(seller, "get_full_name"):
                full_name = seller.get_full_name()

            if full_name and full_name.strip():
                return full_name

            return getattr(
                seller,
                "username",
                "Verified Local Producer"
            )

        return "Verified Local Producer"

    def get_farmer_name(self, obj):
        return self.get_seller_name(obj)

    def get_farm_location(self, obj):
        return obj.farm_location or "Regional Hub"

    def get_image(self, obj):
        request = self.context.get("request")

        if obj.image:
            try:
                if request:
                    return request.build_absolute_uri(
                        obj.image.url
                    )

                return obj.image.url

            except Exception:
                pass

        return (
            "https://images.unsplash.com/"
            "photo-1610348725531-843dff563e2c?w=600"
        )

    def get_organic(self, obj):
        try:
            return obj.details.organic
        except ProductDetails.DoesNotExist:
            return False

class ProductDetailSerializer(serializers.ModelSerializer):
    category = serializers.CharField(
        source="category",
        read_only=True
    )

    seller_name = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    organic = serializers.SerializerMethodField()
    farm_location = serializers.SerializerMethodField()
    delivery_status = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "category",
            "unit",
            "price",
            "stock",
            "image",
            "seller_name",
            "farm_location",
            "delivery_status",
            "description",
            "organic",
        ]

    def get_seller_name(self, obj):
        seller = getattr(obj, "seller", None)

        if not seller:
            return "Verified Local Producer"

        full_name = ""

        if hasattr(seller, "get_full_name"):
            full_name = seller.get_full_name()

        if full_name and full_name.strip():
            return full_name

        return getattr(
            seller,
            "username",
            "Verified Local Producer"
        )

    def get_description(self, obj):
        # ProductDetails description first
        try:
            if obj.details.description:
                return obj.details.description
        except ProductDetails.DoesNotExist:
            pass

        # Product description fallback
        return (
            obj.description
            or "Fresh yield item locally processed and curated directly via organic farms."
        )

    def get_organic(self, obj):
        try:
            return obj.details.organic
        except ProductDetails.DoesNotExist:
            return False

    def get_farm_location(self, obj):
        return obj.farm_location or "Regional Hub"

    def get_delivery_status(self, obj):
        return (
            "Ready for Dispatch"
            if obj.stock > 0
            else "Out of Stock"
        )

    def get_image(self, obj):
        request = self.context.get("request")

        if obj.image:
            try:
                if request:
                    return request.build_absolute_uri(
                        obj.image.url
                    )

                return obj.image.url

            except Exception:
                pass

        return (
            "https://images.unsplash.com/"
            "photo-1610348725531-843dff563e2c?w=600"
        )


# =====================================================================
# 4. CART MANAGEMENT
# =====================================================================

class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(),
        write_only=True,
        source='product'
    )
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'cart', 'product', 'product_id', 'quantity', 'subtotal']
        read_only_fields = ['id', 'cart']

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1")
        return value

    def get_subtotal(self, obj):
        if hasattr(obj, 'subtotal'):
            val = getattr(obj, 'subtotal')
            return val() if callable(val) else val
        price = getattr(getattr(obj, 'product', None), 'price', 0) or 0
        return price * getattr(obj, 'quantity', 0)


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'user', 'items', 'coupon_code', 'created_at', 'updated_at', 'total']
        read_only_fields = ['id', 'user', 'items', 'created_at', 'updated_at']

    def get_total(self, obj):
        if hasattr(obj, 'total'):
            val = getattr(obj, 'total')
            return float(val() if callable(val) else val)
        return 0.0


# =====================================================================
# 5. LOGISTICS & ORDERS
# =====================================================================

class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')
    product_image = serializers.ImageField(source='product.image', read_only=True)
    farmer_id = serializers.ReadOnlyField(source='product.farmer_id', default=None)
    subtotal = serializers.SerializerMethodField()
    status = serializers.ReadOnlyField(source='order.status')

    class Meta:
        model = OrderItem
        fields = [
            'id', 
            'product', 
            'product_name', 
            'product_image', 
            'quantity', 
            'price', 
            'subtotal', 
            'farmer_id',
            'status'  
        ]
        read_only_fields = ['id']

    def get_subtotal(self, obj):
        if hasattr(obj, 'subtotal'):
            val = getattr(obj, 'subtotal')
            return val() if callable(val) else val
        
        price = getattr(obj, 'price', 0) or 0
        quantity = getattr(obj, 'quantity', 0) or 0
        return price * quantity


class OrderSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    items = OrderItemSerializer(source='order_items', many=True, read_only=True)
    customer_name = serializers.SerializerMethodField()
    customer_phone = serializers.SerializerMethodField()
    shipping_address = AddressSerializer(read_only=True)
    address = serializers.PrimaryKeyRelatedField(
        queryset=Address.objects.all(),
        write_only=True,
        source='shipping_address',
        required=True,        
        allow_null=False      
    )

    class Meta:
        model = Order
        fields = [
            'id', 
            'user', 
            'customer_name', 
            'customer_phone', 
            'shipping_address', 
            'address', 
            'created_at', 
            'status', 
            'payment_status', 
            'payment_method', 
            'total_amount', 
            'items'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'total_amount']

    def validate_address(self, value):
        """Ensures the selected shipping address belongs to the authenticated user."""
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user.is_authenticated:
            if value.user != request.user:
                raise serializers.ValidationError("This address does not belong to your account.")
        return value

    def validate_shipping_address(self, value):
        return self.validate_address(value)

    def get_customer_name(self, obj):
        if obj.shipping_address and getattr(obj.shipping_address, 'full_name', None):
            return obj.shipping_address.full_name
        if obj.user:
            return getattr(obj.user, 'full_name', None) or getattr(obj.user, 'username', None) or "Customer"
        return "Customer"

    def get_customer_phone(self, obj):
        if obj.shipping_address and getattr(obj.shipping_address, 'phone', None):
            return obj.shipping_address.phone
        if obj.user and getattr(obj.user, 'phone', None):
            return obj.user.phone
        return "N/A"
    
class PaymentSerializer(serializers.ModelSerializer):
    order = OrderSerializer(read_only=True)
    order_id = serializers.PrimaryKeyRelatedField(
        queryset=Order.objects.all(),
        write_only=True,
        source='order'
    )

    class Meta:
        model = Payment
        fields = ['id', 'order', 'order_id', 'amount', 'payment_method', 'payment_status', 'created_at']

# =====================================================================
# 6. SOCIAL MATRIX & LOGISTICS SYSTEMS
# =====================================================================
class ReviewSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all(), write_only=True, source='product')

    class Meta:
        model = Review
        fields = ['id', 'product', 'product_id', 'user', 'rating', 'comment', 'created_at']

class WishlistSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all(), write_only=True, source='product')

    class Meta:
        model = Wishlist
        fields = ['id', 'user', 'product', 'product_id', 'added_at']

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'user', 'message', 'is_read', 'created_at']

class DeliveryStatusSerializer(serializers.ModelSerializer):
    order = OrderSerializer(read_only=True)
    order_id = serializers.PrimaryKeyRelatedField(
        queryset=Order.objects.all(),
        write_only=True,
        source='order'
    )
    delivery_person = UserProfileSerializer(read_only=True)
    delivery_person_id = serializers.PrimaryKeyRelatedField(
        queryset=UserProfile.objects.filter(user__role='delivery'), # Checked: Filters Profile via nested role
        write_only=True,
        source='delivery_person'
    )

    class Meta:
        model = DeliveryStatus
        fields = ['id', 'order', 'order_id', 'delivery_person', 'delivery_person_id', 'status', 'updated_at']