from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, CustomLoginView, ProfileView, CustomerListView,
    CategoryViewSet, FoodItemViewSet, RestaurantTableViewSet,
    CartView, CartAddItemView, CartUpdateItemView, CartRemoveItemView,
    OrderViewSet, PaymentViewSet, DashboardStatsView
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'foods', FoodItemViewSet, basename='food')
router.register(r'tables', RestaurantTableViewSet, basename='table')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'payments', PaymentViewSet, basename='payment')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomLoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('customers/', CustomerListView.as_view(), name='customers'),
    path('cart/', CartView.as_view(), name='cart'),
    path('cart/add/', CartAddItemView.as_view(), name='cart-add'),
    path('cart/items/<int:item_id>/', CartUpdateItemView.as_view(), name='cart-update'),
    path('cart/items/<int:item_id>/remove/', CartRemoveItemView.as_view(), name='cart-remove'),
    path('dashboard/', DashboardStatsView.as_view(), name='dashboard'),
    path('', include(router.urls)),
]