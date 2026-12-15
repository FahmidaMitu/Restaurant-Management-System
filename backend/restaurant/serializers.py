from decimal import Decimal
from django.db import transaction
from rest_framework import serializers
from .models import (
    User, Category, FoodItem, RestaurantTable,
    Cart, CartItem, Order, OrderItem, Payment
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone', 'address', 'date_joined']
        read_only_fields = ['id', 'date_joined']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'phone', 'address']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            address=validated_data.get('address', ''),
            role='CUSTOMER',
        )
        Cart.objects.get_or_create(user=user)
        return user


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'created_at']


class FoodItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = FoodItem
        fields = [
            'id', 'category', 'category_name', 'name', 'description',
            'image', 'price', 'is_available', 'created_at', 'updated_at'
        ]

    def validate_price(self, value):
        if value <= Decimal('0.00'):
            raise serializers.ValidationError("Price must be greater than zero.")
        return value


class RestaurantTableSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantTable
        fields = ['id', 'table_number', 'seating_capacity', 'status']


class CartItemSerializer(serializers.ModelSerializer):
    food_item_detail = FoodItemSerializer(source='food_item', read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'food_item', 'food_item_detail', 'quantity', 'subtotal']

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'user', 'items', 'total_amount', 'updated_at']
        read_only_fields = ['user']


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'amount', 'payment_method',
            'payment_status', 'transaction_reference', 'paid_at', 'created_at'
        ]
        read_only_fields = ['id', 'order', 'amount', 'paid_at', 'created_at']


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'food_item', 'food_name', 'unit_price', 'quantity', 'subtotal']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)
    customer_name = serializers.CharField(source='customer.username', read_only=True)
    table_number = serializers.CharField(source='table.table_number', read_only=True, default=None)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer', 'customer_name',
            'table', 'table_number', 'status', 'total_amount',
            'notes', 'items', 'payment', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'order_number', 'customer', 'status', 'total_amount', 'created_at', 'updated_at']


class CreateOrderSerializer(serializers.Serializer):
    table_id = serializers.IntegerField(required=False, allow_null=True)
    payment_method = serializers.ChoiceField(
        choices=['CASH', 'CARD', 'MOBILE_BANKING'],
        default='CASH'
    )
    notes = serializers.CharField(required=False, allow_blank=True, default='')
    items = serializers.ListField(
        child=serializers.DictField(),
        required=False,
    )

    @transaction.atomic
    def create(self, validated_data):
        user = self.context['request'].user
        table = None
        table_id = validated_data.get('table_id')
        if table_id:
            try:
                table = RestaurantTable.objects.get(id=table_id)
            except RestaurantTable.DoesNotExist:
                raise serializers.ValidationError({"table_id": "Selected restaurant table does not exist."})

        raw_items = validated_data.get('items')
        order_line_items = []

        if raw_items is not None:
            if len(raw_items) == 0:
                raise serializers.ValidationError({"items": "Order must contain at least one item."})
            for entry in raw_items:
                food_id = entry.get('food_item_id')
                qty = entry.get('quantity', 1)
                if not isinstance(qty, int) or qty <= 0:
                    raise serializers.ValidationError({"items": "Item quantity must be greater than zero."})
                try:
                    food = FoodItem.objects.get(id=food_id)
                except FoodItem.DoesNotExist:
                    raise serializers.ValidationError({"items": f"Food item {food_id} not found."})
                if not food.is_available:
                    raise serializers.ValidationError({"items": f"'{food.name}' is currently unavailable."})
                order_line_items.append((food, qty))
        else:
            cart, _ = Cart.objects.get_or_create(user=user)
            cart_items = list(cart.items.select_related('food_item').all())
            if not cart_items:
                raise serializers.ValidationError({"cart": "Your shopping cart is empty."})
            for c_item in cart_items:
                if c_item.quantity <= 0:
                    raise serializers.ValidationError({"cart": "Item quantity must be greater than zero."})
                if not c_item.food_item.is_available:
                    raise serializers.ValidationError(
                        {"cart": f"'{c_item.food_item.name}' is currently unavailable."}
                    )
                order_line_items.append((c_item.food_item, c_item.quantity))

        backend_total = Decimal('0.00')
        for food, qty in order_line_items:
            backend_total += food.price * qty

        order = Order.objects.create(
            customer=user,
            table=table,
            status='PENDING',
            total_amount=backend_total,
            notes=validated_data.get('notes', ''),
        )

        for food, qty in order_line_items:
            OrderItem.objects.create(
                order=order,
                food_item=food,
                food_name=food.name,
                unit_price=food.price,
                quantity=qty,
            )

        Payment.objects.create(
            order=order,
            amount=backend_total,
            payment_method=validated_data.get('payment_method', 'CASH'),
            payment_status='PENDING',
        )

        if raw_items is None:
            Cart.objects.filter(user=user).first().items.all().delete()

        return order


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']
    )