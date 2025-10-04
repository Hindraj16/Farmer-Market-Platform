from rest_framework import serializers
from .models import (
    Address, FarmerProfile, ConsumerProfile, Category, User,
    Product, ProductDetails, Cart, CartItem, Order, OrderItem,
    Payment, Review, Wishlist, Notification, DeliveryPerson, DeliveryStatus
)




# -------------------------
# User & Register serializers
# -------------------------
class UserSerializer(serializers.ModelSerializer):
  
    class Meta:
        model = User
        fields = ['id', 'full_name', 'email', 'phone', 'role','addresses', 'is_active', 'is_staff', 'is_superuser',]
        read_only_fields = ['id', 'role']

class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['email', 'full_name', 'phone', 'role', 'password']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

# -------------------------
# Address serializer
# -------------------------
class AddressSerializer(serializers.ModelSerializer):
    """
    Serializer for the Address model.
    """
    class Meta:
        model = Address
        fields = ['id', 'user', 'full_name', 'phone', 'addressLine', 'taluka', 'district', 'state', 'pincode']
        read_only_fields = ['user']


# -------------------------
# Profile serializers
# -------------------------
class FarmerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        queryset = User.objects.filter(role=User.ROLE_FARMER),
        write_only=True,
        source='user'
    )

    class Meta:
        model = FarmerProfile
        fields = "__all__"


class ConsumerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.ROLE_CONSUMER),
        write_only=True,
        source='user'
    )

    class Meta:
        model = ConsumerProfile
        fields = "__all__"


# -------------------------
# Category / Product serializers
# -------------------------
class CategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'parent', 'subcategories']

    def get_subcategories(self, obj):
        return CategorySerializer(obj.subcategories.all(), many=True).data


class ProductDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductDetails
        fields = ['id', 'product', 'description', 'expiry_date', 'organic']


class ProductSerializer(serializers.ModelSerializer):
    details = ProductDetailsSerializer(read_only=True)
    farmer = UserSerializer(read_only=True)
    farmer_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.ROLE_FARMER),
        write_only=True,
        source='farmer'
    )

    class Meta:
        model = Product
        fields = ['id', 'farmer', 'farmer_id', 'category', 'name', 'unit', 'price', 'discount_price', 'stock', 'available', 'is_verified', 'rating', 'image', 'details', 'created_at']


# -------------------------
# Cart & CartItem serializers
# -------------------------
class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(),
        write_only=True,
        source='product'
    )

    class Meta:
        model = CartItem
        fields = ['id', 'cart', 'product', 'product_id', 'quantity']

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1")
        return value


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'user', 'items', 'coupon_code', 'created_at', 'updated_at', 'total']
        read_only_fields = ['user', 'items', 'created_at', 'updated_at']

    def get_total(self, obj):
        return obj.total()


# -------------------------
# Order & OrderItem serializers
# -------------------------
class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'quantity', 'price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    shipping_address = AddressSerializer(read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'user', 'shipping_address', 'created_at', 'status', 'total_amount', 'delivery_date', 'tracking_number', 'items']


# -------------------------
# Payment serializer
# -------------------------
class PaymentSerializer(serializers.ModelSerializer):
    order = OrderSerializer(read_only=True)
    order_id = serializers.PrimaryKeyRelatedField(
        queryset=Order.objects.all(),
        write_only=True,
        source='order'
    )

    class Meta:
        model = Payment
        fields = ['id', 'order', 'order_id', 'transaction_id', 'amount', 'currency', 'payment_method', 'payment_status', 'created_at']


# -------------------------
# Review / Wishlist / Notification
# -------------------------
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


# -------------------------
# Delivery serializers
# -------------------------
class DeliveryPersonSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.ROLE_DELIVERY),
        write_only=True,
        source='user'
    )

    class Meta:
        model = DeliveryPerson
        fields = ['id', 'user', 'user_id', 'vehicle_number', 'phone']


class DeliveryStatusSerializer(serializers.ModelSerializer):
    order = OrderSerializer(read_only=True)
    order_id = serializers.PrimaryKeyRelatedField(
        queryset=Order.objects.all(),
        write_only=True,
        source='order'
    )
    delivery_person = DeliveryPersonSerializer(read_only=True)
    delivery_person_id = serializers.PrimaryKeyRelatedField(
        queryset=DeliveryPerson.objects.all(),
        write_only=True,
        source='delivery_person'
    )

    class Meta:
        model = DeliveryStatus
        fields = ['id', 'order', 'order_id', 'delivery_person', 'delivery_person_id', 'status', 'updated_at']
