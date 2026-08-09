from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import (
    User,
    UserProfile,
    Address,
    Category,
    Product,
    ProductDetails,
    Cart,
    CartItem,
    Order,
    OrderItem,
    Payment,
    Review,
    Wishlist,
    Notification,
    DeliveryStatus,
    SellerRequest,
)

# =====================================================================
# INLINE LAYOUTS
# =====================================================================

@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'user',
        'full_name',
        'phone',
        'addressLine',   # ← add this
        'taluka',
        'district',
        'state',
        'pincode'
    )

    search_fields = (
        'full_name',
        'phone',
        'addressLine',
        'taluka',
        'district'
    )

    list_filter = (
        'state',
        'district',
    )


class AddressInline(admin.StackedInline):
    model = Address
    extra = 0

    fields = (
        'full_name',
        'phone',
        'addressLine',
        'taluka',
        'district',
        'state',
        'pincode'
    )
class UserProfileInline(admin.StackedInline):
    model = UserProfile
    extra = 0
    max_num = 1
    can_delete = False
    fieldsets = (
        ('Shared Info', {'fields': ('alternative_phone',)}),
        ('Farmer Details', {'fields': ('farm_name', 'farm_address', 'farm_description')}),
        ('Consumer Details', {'fields': ('preferred_delivery_address',)}),
        ('Delivery Agent Details', {'fields': ('vehicle_type', 'vehicle_number', 'is_available', 'current_city')}),
    )


class ProductDetailsInline(admin.StackedInline):
    model = ProductDetails
    extra = 0


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


# =====================================================================
# AUTHENTICATION & PROFILE ADMIN
# =====================================================================

@admin.register(User)
class CustomUserAdmin(BaseUserAdmin):
    # Display the unified profile and addresses inline inside the User dashboard
    inlines = [AddressInline, UserProfileInline]

    list_display = (
        "id",
        "email",
        "full_name",
        "phone",
        "role",
        "is_staff",
        "is_active",
    )

    ordering = ("email",)

    list_filter = (
        "role",
        "is_staff",
        "is_active",
    )

    search_fields = (
        "email",
        "full_name",
        "phone",
    )

    fieldsets = (
        (
            "Account",
            {
                "fields": (
                    "email",
                    "password",
                )
            },
        ),
        (
            "Personal",
            {
                "fields": (
                    "full_name",
                    "phone",
                    "role",
                )
            },
        ),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
    )

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "email",
                    "password1",
                    "password2",
                    "role",
                ),
            },
        ),
    )

from django.contrib import admin
from django.contrib import messages
from .models import SellerRequest

@admin.register(SellerRequest)
class SellerRequestAdmin(admin.ModelAdmin):
    # Columns displayed in the list view table layout
    list_display = ("get_user_identifier", "farm_name", "status", "created_at")
    
    # Filter sidebar parameters corresponding to django admin dashboard layouts
    list_filter = ("status", "created_at")
    
    # Global search capability tracking base records
    search_fields = ("user__email", "user__username", "farm_name")
    
    # Custom administrative quick actions dropdown menu hooks
    actions = ["approve_seller_requests", "reject_seller_requests"]

    def get_user_identifier(self, obj):
        """Safely extracts a readable string representation for user identification."""
        return getattr(obj.user, 'email', str(obj.user))
    get_user_identifier.short_description = 'User'

    def change_user_to_seller_role(self, user):
        """
        Helper tracking role adjustment downstream actions.
        Modify this method depending on how roles are assigned in your Custom User Model.
        """
        # Example A: If your custom user model has an 'is_seller' boolean property:
        if hasattr(user, 'is_seller'):
            user.is_seller = True
            
        # Example B: If you use a 'role' choice field string profile architecture:
        if hasattr(user, 'role'):
            user.role = 'vendor'  # Or 'seller' based on database strings
            
        user.save()

    def revert_user_from_seller_role(self, user):
        """Reverts user access back to a standard normal consumer account if rejected."""
        if hasattr(user, 'is_seller'):
            user.is_seller = False
        if hasattr(user, 'role'):
            user.role = 'consumer'
        user.save()

    def save_model(self, request, obj, form, change):
        """
        Intercepts manual updates from the detail edit form page view dropdowns
        to trigger state transformations automatically upon save button execution.
        """
        if change: # If modifying an existing pending entry record
            if obj.status == "APPROVED":
                self.change_user_to_seller_role(obj.user)
                messages.success(request, f"User {obj.user} role updated to Seller successfully.")
            elif obj.status == "REJECTED":
                self.revert_user_from_seller_role(obj.user)
                messages.warning(request, f"User {obj.user} verification rejected. Default access restored.")
                
        super().save_model(request, obj, form, change)

    # --- CUSTOM BULK DROPDOWN ACTION HANDLERS ---

    def approve_seller_requests(self, request, queryset):
        """Bulk action tool selector to approve multiple vendor rows at once."""
        updated_count = 0
        for seller_req in queryset:
            if seller_req.status != "APPROVED":
                seller_req.status = "APPROVED"
                seller_req.save()
                self.change_user_to_seller_role(seller_req.user)
                updated_count += 1
                
        self.message_user(
            request, 
            f"Successfully approved {updated_count} seller requests and upgraded their user roles.",
            messages.SUCCESS
        )
    approve_seller_requests.short_description = "Mark selected requests as Approved (Upgrade to Seller)"

    def reject_seller_requests(self, request, queryset):
        """Bulk action tool selector to reject multiple vendor rows at once."""
        updated_count = 0
        for seller_req in queryset:
            if seller_req.status != "REJECTED":
                seller_req.status = "REJECTED"
                seller_req.save()
                self.revert_user_from_seller_role(seller_req.user)
                updated_count += 1
                
        self.message_user(
            request, 
            f"Successfully rejected {updated_count} seller requests and reset their roles.",
            messages.WARNING
        )
    reject_seller_requests.short_description = "Mark selected requests as Rejected (Reset to Normal)"
@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "farm_name", "vehicle_number", "is_available", "created_at")
    search_fields = ("user__email", "user__full_name", "farm_name", "vehicle_number")
    list_filter = ("is_available", "vehicle_type")


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name")
    search_fields = ("name",)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    # Standard fields present on your Product model
    list_display = (
        'id',
        'name',
        'get_seller',
        'price',
        'unit',
        'stock',
        'get_status',
    )
    
    # Filter by existing fields (category and created_at if available)
    list_filter = ('category',)
    
    search_fields = ('name', 'description')

    @admin.display(description='Seller / Farmer')
    def get_seller(self, obj):
        # Checks for 'farmer' or 'seller' attributes safely
        user = getattr(obj, 'farmer', None) or getattr(obj, 'seller', None)
        if user:
            full_name = user.get_full_name()
            return full_name if full_name.strip() else user.username
        return "N/A"

    @admin.display(description='Status')
    def get_status(self, obj):
        # Checks for 'available' or 'is_available' boolean flags or defaults to stock count
        is_avail = getattr(obj, 'available', getattr(obj, 'is_available', True))
        if (obj.stock or 0) > 0 and is_avail:
            return "Active"
        return "Out of Stock"

# ------------------------------------------------------------------
# Active Cart & Cart Items Admin Setup
# ------------------------------------------------------------------
class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0  
    fields = ['product', 'quantity', 'get_item_price', 'get_line_total']
    readonly_fields = ['get_item_price', 'get_line_total']

    def get_item_price(self, obj):
        if obj.product:
            price = getattr(obj.product, 'discount_price', None) or obj.product.price
            return f"₹{price}"
        return "₹0"
    get_item_price.short_description = 'Unit Price'

    def get_line_total(self, obj):
        if obj.product:
            price = getattr(obj.product, 'discount_price', None) or obj.product.price
            return f"₹{price * obj.quantity}"
        return "₹0"
    get_line_total.short_description = 'Total Cost'


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    inlines = [CartItemInline]
    list_display = ['id', 'user', 'get_total_items', 'get_cart_total', 'created_at', 'updated_at']
    search_fields = ['user__email', 'user__username']
    readonly_fields = ['created_at', 'updated_at']

    def get_total_items(self, obj):
        # Dynamically support either custom related_name="items" or default "cartitem_set"
        cart_items = getattr(obj, 'items', None) or getattr(obj, 'cartitem_set', None)
        if cart_items:
            return sum(item.quantity for item in cart_items.all())
        return 0
    get_total_items.short_description = 'Total Items'

    def get_cart_total(self, obj):
        # Dynamically support either custom related_name="items" or default "cartitem_set"
        cart_items = getattr(obj, 'items', None) or getattr(obj, 'cartitem_set', None)
        total = 0
        if cart_items:
            for item in cart_items.all():
                price = getattr(item.product, 'discount_price', None) or item.product.price
                total += price * item.quantity
        return f"₹{total}"
    get_cart_total.short_description = 'Cart Total'


# ------------------------------------------------------------------
# Past Order History & Order Items Admin Setup
# ------------------------------------------------------------------
class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    raw_id_fields = ['product']  # Optimizes dropdown rendering for large product catalogs
    fields = ['product', 'quantity', 'price', 'get_subtotal']
    readonly_fields = ['get_subtotal']

    def get_subtotal(self, obj):
        """Safely calculates subtotal even if subtotal isn't a direct DB field."""
        if obj.pk and obj.price is not None and obj.quantity is not None:
            return obj.price * obj.quantity
        return 0
    get_subtotal.short_description = "Subtotal"

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'status', 'total_amount', 'shipping_address', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = [
        'id', 
        'user__email', 
        'user__username', 
        'shipping_address__address', 
        'shipping_address__city'
    ]
    list_select_related = ['user', 'shipping_address']
    raw_id_fields = ['user', 'shipping_address']
    inlines = [OrderItemInline]
    ordering = ['-created_at']

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    # Fixed field match from 'status' to 'payment_status'
    list_display = ("id", "order", "payment_status", "created_at")
    search_fields = ("order__id",)


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "product", "rating", "created_at")
    list_filter = ("rating",)
    search_fields = ("user__email", "product__name")


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "added_at")
    search_fields = ("user__email",)


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    # Fixed field match from 'title' to 'message'
    list_display = ("id", "user", "message", "is_read", "created_at")
    list_filter = ("is_read",)
    search_fields = ("user__email", "message")


@admin.register(DeliveryStatus)
class DeliveryStatusAdmin(admin.ModelAdmin):
    list_display = ("id", "order", "delivery_person", "status", "updated_at")
    list_filter = ("status",)
    search_fields = ("order__id", "delivery_person__user__email")