import re
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.conf import settings
from django.core.validators import RegexValidator
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

# -------------------------------------------------------------------------
# Custom User Manager
# -------------------------------------------------------------------------
class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        extra_fields.setdefault('role', 'consumer')
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)


# -------------------------------------------------------------------------
# Custom User Model
# -------------------------------------------------------------------------
class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CONSUMER = 'user'
    ROLE_FARMER = 'seller'
    ROLE_DELIVERY = 'delivery'
    ROLE_ADMIN = 'admin'

    ROLE_CHOICES = [
        (ROLE_CONSUMER, 'User'),
        (ROLE_FARMER, 'Seller'),
        (ROLE_DELIVERY, 'Delivery'),
        (ROLE_ADMIN, 'Admin'),
    ]

    full_name = models.CharField(max_length=150, blank=True)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=30, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_CONSUMER)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)

    date_joined = models.DateTimeField(default=timezone.now)
    last_login = models.DateTimeField(blank=True, null=True)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return self.email

    def get_full_name(self):
        return self.full_name

    def get_short_name(self):
        return self.full_name or self.email.split('@')[0]

class SellerRequest(models.Model):
    # Changed keys to UPPERCASE to align flawlessly with the React frontend logic
    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="seller_request" # Added related_name for easier querying
    )

    farm_name = models.CharField(
        max_length=150
    )

    # FIXED: Removed the outer redundant wrapping parentheses
    business_license = models.FileField(
        upload_to="seller_docs/",
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING" # Updated default fallback reference to UPPERCASE
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        # Gracefully falls back to username if email doesn't exist on the custom user
        user_identifier = getattr(self.user, 'email', str(self.user))
        return f"{user_identifier} - {self.status}"
# -------------------------------------------------------------------------
# Address Model
# -------------------------------------------------------------------------
class Address(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='addresses'
    )
    full_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    addressLine = models.CharField(max_length=255)
    taluka = models.CharField(max_length=100, blank=True, null=True)
    district = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)

    class Meta:
        verbose_name = 'Address'
        verbose_name_plural = 'Addresses'

    def __str__(self):
        return f"{self.full_name}'s address ({self.taluka}, {self.district}, {self.state})"


# -------------------------------------------------------------------------
# Unified Role-Based User Profile Model
# -------------------------------------------------------------------------
# p_farmer/models.py (or wherever your models are located)

class UserProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    logo = models.ImageField(upload_to='store_logos/', blank=True, null=True)

    # --- Shared Fields ---
    alternative_phone = models.CharField(max_length=17, blank=True, null=True)

    # --- Farmer Specific Fields ---
    farm_name = models.CharField(max_length=150, blank=True, null=True, default="My Farm Hub")
    farm_address = models.ForeignKey(Address, on_delete=models.SET_NULL, null=True, blank=True, related_name='seller_profiles')
    farm_description = models.TextField(blank=True, null=True, help_text="Elongated farm bio, cultivation methods, and regional history.")
    
    store_name = models.CharField(max_length=255, default="My Farm Store")
    store_tagline = models.CharField(max_length=255, blank=True, null=True)
    store_description = models.TextField(blank=True, null=True)
    store_email = models.EmailField(blank=True, null=True)
    
    # NEW: Business / Government info
    seller_name = models.CharField(max_length=150, blank=True, null=True)
    farm_type = models.CharField(max_length=50, default="Organic Farm")
    experience = models.CharField(max_length=50, default="5+ Years")
    employees = models.IntegerField(default=0)
    gst_number = models.CharField(max_length=15, blank=True, null=True)
    pan_number = models.CharField(max_length=10, blank=True, null=True)

    # NEW: Social Handles 
    facebook = models.URLField(blank=True, null=True)
    instagram = models.URLField(blank=True, null=True)
    youtube = models.URLField(blank=True, null=True)
    twitter = models.URLField(blank=True, null=True)

    # NEW: Store Status Settings Toggles
    enable_store = models.BooleanField(default=True)
    show_on_homepage = models.BooleanField(default=True)
    allow_contact = models.BooleanField(default=True)
    vacation_mode = models.BooleanField(default=False)
    vacation_message = models.TextField(blank=True, null=True, default="We are on vacation. Our store will be available soon.")

    # --- Consumer Specific Fields ---
    preferred_delivery_address = models.ForeignKey(Address, on_delete=models.SET_NULL, null=True, blank=True, related_name='user_profiles')

    # --- Delivery Specific Fields ---
    vehicle_type = models.CharField(max_length=50, blank=True, null=True, help_text="e.g., Motorcycle, Mini Truck, Bicycle")
    vehicle_number = models.CharField(max_length=30, blank=True, null=True)
    is_available = models.BooleanField(default=True, help_text="Designates if delivery agent is active on shift.")
    current_city = models.CharField(max_length=100, blank=True, null=True)

    class Meta:
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'

    def __str__(self):
        return f"Profile - {self.user.email} ({self.user.get_role_display()})"


# -------------------------------------------------------------------------
# DATABASE SIGNALS: Safe Auto-Initialization
# -------------------------------------------------------------------------
@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_or_save_user_profile(sender, instance, created, **kwargs):
    """
    Automatically creates a single unified profile whenever a new user registers, 
    regardless of their assigned system role.
    """
    if created:
        UserProfile.objects.create(user=instance)
    else:
        if hasattr(instance, 'profile'):
            instance.profile.save()


# -------------------------
# Category
# -------------------------
class Category(models.Model):
    name = models.CharField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    parent = models.ForeignKey(
        'self',
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name='subcategories'
    )

    class Meta:
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'

    def __str__(self):
        return self.name

# Product
class Product(models.Model):
    UNIT_CHOICES = [
        ('Kg', 'Kilogram (Kg)'),
        ('Gram', 'Gram (g)'),
        ('Litre', 'Litre (L)'),
        ('Ml', 'Millilitre (ml)'),
        ('Piece', 'Piece / Unit'),
        ('Dozen', 'Dozen'),
        ('Quintal', 'Quintal (100 Kg)'),
        ('Ton', 'Ton'),
        ('Pack', 'Packet / Bundle'),
    ]

    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='products'
    )
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=100, default='General Produce', db_index=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(
        max_length=20, 
        choices=UNIT_CHOICES, 
        default='Kg', 
        help_text="Select measurement unit for this product"
    )
    stock = models.IntegerField(default=0)
    description = models.TextField(blank=True, null=True)
    
    # Extra attributes for product specs
    farm_location = models.CharField(max_length=255, blank=True, null=True)
    delivery_status = models.CharField(max_length=100, default='Ready for Dispatch')
    shelf_life = models.CharField(max_length=100, blank=True, null=True)
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - ₹{self.price}/{self.unit}"


# -------------------------
# Product Details
# -------------------------
class ProductDetails(models.Model):
    product = models.OneToOneField(
        Product, 
        on_delete=models.CASCADE, 
        related_name='details'
    )
    description = models.TextField(blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    organic = models.BooleanField(default=False)

    class Meta:
        verbose_name = 'Product Detail'
        verbose_name_plural = 'Product Details'

    def __str__(self):
        return f"Details for {self.product.name}"

# -------------------------
# Cart
# -------------------------
class Cart(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='cart'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    coupon_code = models.CharField(max_length=50, blank=True, null=True)

    def total(self):
        return sum(item.subtotal() for item in self.items.all())

    def __str__(self):
        return f"Cart({self.user.email})"
    

class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE
    )
    quantity = models.PositiveIntegerField(default=1)

    def subtotal(self):
        price = self.product.discount_price if self.product.discount_price else self.product.price
        return price * self.quantity

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"
    

# -------------------------
# Orders
# -------------------------
from django.db import models
from django.conf import settings

class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]
    PAYMENT_STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Completed', 'Completed'),
        ('Failed', 'Failed'),
    ]
    PAYMENT_METHOD_CHOICES = [
        ('upi', 'UPI'),
        ('card', 'Card'),
        ('cod', 'COD'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    shipping_address = models.ForeignKey('Address', on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='Pending')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, default='upi')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Order #{self.id} - {self.user}"


class OrderItem(models.Model):
    ITEM_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Confirmed'),
        ('processing', 'Processing'),
        ('packed', 'Packed'),
        ('ready_for_dispatch', 'Ready For Dispatch'),
        ('out_for_delivery', 'Out For Delivery'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )
    product = models.ForeignKey(
        'Product',
        on_delete=models.PROTECT, # Prevents deletion of products that are tied to existing orders
        related_name='order_items'
    )
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2) # Unit price at purchase time
    
    # Item-level status for Multi-Vendor tracking
    item_status = models.CharField(max_length=30, choices=ITEM_STATUS_CHOICES, default='pending')

    @property
    def subtotal(self):
        return self.quantity * self.price

    def __str__(self):
        return f"{self.quantity} x {self.product.name} (Order #{self.order.id})"
    

# Payment & Social Matrix
class Payment(models.Model):
    order = models.OneToOneField(
        Order,
        on_delete=models.CASCADE,
        related_name='payment'
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=20)
    payment_status = models.CharField(max_length=20, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment for Order {self.order.id}"
    

class Review(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )
    rating = models.PositiveSmallIntegerField(default=5)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Review by {self.user.email}"


class Wishlist(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='wishlist'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='wishlisted'
    )
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'product')


class Notification(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    message = models.CharField(max_length=255)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.message


# -------------------------------------------------------------------------
# Logistics System Status
# -------------------------------------------------------------------------
class DeliveryStatus(models.Model):
    STATUS_CHOICES = [
        ('out_for_delivery', 'Out for delivery'),
        ('delivered', 'Delivered'),
        ('with_driver', 'With driver'),
    ]

    order = models.OneToOneField(
        Order,
        on_delete=models.CASCADE,
        related_name='delivery_status'
    )
    # Target the unified profile engine straight for handling order dispatching
    delivery_person = models.ForeignKey(
        UserProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={'user__role': 'delivery'},
        related_name='assigned_deliveries'
    )
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='with_driver')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Delivery Status'
        verbose_name_plural = 'Delivery Statuses'

    def __str__(self):
        return f"{self.order} - {self.status}"