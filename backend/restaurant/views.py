from decimal import Decimal
from django.db.models import Sum
from django.utils import timezone
from rest_framework import viewsets, status, generics, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import (
    User, Category, FoodItem, RestaurantTable,
    Cart, CartItem, Order, Payment
)
from .serializers import (
    UserSerializer, RegisterSerializer, CategorySerializer,
    FoodItemSerializer, RestaurantTableSerializer, CartSerializer,
    OrderSerializer, CreateOrderSerializer,
    OrderStatusUpdateSerializer, PaymentSerializer
)
from .permissions import IsAdminOrStaff, IsAdminOrReadOnly


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data


class CustomLoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class CustomerListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAdminOrStaff]

    def get_queryset(self):
        return User.objects.filter(role='CUSTOMER').order_by('-date_joined')


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class FoodItemViewSet(viewsets.ModelViewSet):
    serializer_class = FoodItemSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = FoodItem.objects.select_related('category').all()
        user = self.request.user
        if not (user and user.is_authenticated and user.is_admin_or_staff()):
            queryset = queryset.filter(is_available=True)

        category_id = self.request.query_params.get('category')
        if category_id:
            queryset = queryset.filter(category_id=category_id)
        return queryset


class RestaurantTableViewSet(viewsets.ModelViewSet):
    queryset = RestaurantTable.objects.all()
    serializer_class = RestaurantTableSerializer
    permission_classes = [IsAdminOrReadOnly]


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


class CartAddItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        food_id = request.data.get('food_item_id')
        try:
            quantity = int(request.data.get('quantity', 1))
        except (TypeError, ValueError):
            return Response({"error": "Invalid quantity."}, status=status.HTTP_400_BAD_REQUEST)

        if quantity <= 0:
            return Response({"error": "Quantity must be greater than zero."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            food = FoodItem.objects.get(id=food_id)
        except FoodItem.DoesNotExist:
            return Response({"error": "Food item not found."}, status=status.HTTP_404_NOT_FOUND)

        if not food.is_available:
            return Response({"error": "This food item is currently unavailable."}, status=status.HTTP_400_BAD_REQUEST)

        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_item, created = CartItem.objects.get_or_create(cart=cart, food_item=food)
        if created:
            cart_item.quantity = quantity
        else:
            cart_item.quantity += quantity
        cart_item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class CartUpdateItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, item_id):
        try:
            cart_item = CartItem.objects.get(id=item_id, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({"error": "Cart item not found."}, status=status.HTTP_404_NOT_FOUND)

        try:
            quantity = int(request.data.get('quantity', 1))
        except (TypeError, ValueError):
            return Response({"error": "Invalid quantity."}, status=status.HTTP_400_BAD_REQUEST)

        if quantity <= 0:
            cart_item.delete()
        else:
            cart_item.quantity = quantity
            cart_item.save()

        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class CartRemoveItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, item_id):
        try:
            cart_item = CartItem.objects.get(id=item_id, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({"error": "Cart item not found."}, status=status.HTTP_404_NOT_FOUND)

        cart_item.delete()
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        base_qs = Order.objects.select_related('customer', 'table', 'payment').prefetch_related('items')
        if user.is_admin_or_staff():
            return base_qs.all()
        return base_qs.filter(customer=user)

    def create(self, request, *args, **kwargs):
        serializer = CreateOrderSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        output_serializer = OrderSerializer(order)
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], url_path='status', permission_classes=[IsAdminOrStaff])
    def update_status(self, request, pk=None):
        order = self.get_object()
        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order.status = serializer.validated_data['status']
        order.save()
        return Response(OrderSerializer(order).data)


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_admin_or_staff():
            return Payment.objects.select_related('order', 'order__customer').all()
        return Payment.objects.select_related('order').filter(order__customer=user)

    @action(detail=True, methods=['post'], url_path='pay')
    def pay(self, request, pk=None):
        payment = self.get_object()
        if payment.order.customer != request.user and not request.user.is_admin_or_staff():
            return Response({"error": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        method = request.data.get('payment_method', payment.payment_method)
        ref = request.data.get('transaction_reference', f"TXN-{timezone.now().strftime('%H%M%S')}")
        payment.mark_as_paid(method=method, ref=ref)
        return Response(PaymentSerializer(payment).data)


class DashboardStatsView(APIView):
    permission_classes = [IsAdminOrStaff]

    def get(self, request):
        now = timezone.now()
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

        non_cancelled_orders = Order.objects.exclude(status='CANCELLED')
        total_sales = non_cancelled_orders.aggregate(total=Sum('total_amount'))['total'] or Decimal('0.00')
        todays_orders_count = Order.objects.filter(created_at__gte=today_start).count()
        recent_orders = Order.objects.select_related('customer', 'payment').order_by('-created_at')[:8]

        data = {
            'total_food_items': FoodItem.objects.count(),
            'total_categories': Category.objects.count(),
            'total_customers': User.objects.filter(role='CUSTOMER').count(),
            'total_orders': Order.objects.count(),
            'todays_orders': todays_orders_count,
            'total_sales': str(total_sales),
            'recent_orders': OrderSerializer(recent_orders, many=True).data,
        }
        return Response(data)