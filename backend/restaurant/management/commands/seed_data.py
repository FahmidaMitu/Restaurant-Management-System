from decimal import Decimal
from django.core.management.base import BaseCommand
from restaurant.models import User, Category, FoodItem, RestaurantTable, Cart


class Command(BaseCommand):
    help = 'Seed initial categories, food items, tables, admin user, and demo customer'

    def handle(self, *args, **kwargs):
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@restaurant.local',
                'first_name': 'Restaurant',
                'last_name': 'Manager',
                'role': 'ADMIN',
                'is_staff': True,
            }
        )
        if created:
            admin_user.set_password('Admin1234')
            admin_user.save()

        customer_user, c_created = User.objects.get_or_create(
            username='customer1',
            defaults={
                'email': 'customer1@restaurant.local',
                'first_name': 'Arafat',
                'last_name': 'Islam',
                'role': 'CUSTOMER',
                'phone': '01700000000',
                'address': 'Mirpur, Dhaka',
            }
        )
        if c_created:
            customer_user.set_password('Customer1234')
            customer_user.save()
        Cart.objects.get_or_create(user=customer_user)

        categories_data = [
            ('Fast Food', 'Quick bites, crispy snacks, and fries'),
            ('Pizza', 'Hand-tossed oven-baked pizzas'),
            ('Burger', 'Juicy flame-grilled burgers'),
            ('Drinks', 'Refreshing beverages, shakes, and coffees'),
            ('Desserts', 'Sweet treats and cakes'),
            ('Rice and Meals', 'Hearty platters, biryanis, and combo meals'),
        ]
        cat_map = {}
        for name, desc in categories_data:
            cat, _ = Category.objects.get_or_create(name=name, defaults={'description': desc})
            cat_map[name] = cat

        foods_data = [
            ('Burger', 'Classic Beef Burger', 'Grilled beef patty, cheddar cheese, lettuce, tomato, and house sauce.', Decimal('12.50'), True),
            ('Burger', 'Crispy Chicken Burger', 'Golden fried chicken fillet with spicy mayo and pickles.', Decimal('10.50'), True),
            ('Pizza', 'Margherita Pizza', 'San Marzano tomato sauce, fresh mozzarella, and sweet basil.', Decimal('16.00'), True),
            ('Pizza', 'BBQ Chicken Pizza', 'Smoky BBQ chicken, red onions, mozzarella, and cilantro.', Decimal('18.50'), True),
            ('Fast Food', 'Crispy French Fries', 'Salted golden potato fries served with ketchup.', Decimal('4.50'), True),
            ('Rice and Meals', 'Chicken Biryani Platter', 'Aromatic basmati rice slow-cooked with spiced chicken and roast.', Decimal('14.00'), True),
            ('Drinks', 'Cold Coffee Frappe', 'Chilled blended espresso with milk and cream.', Decimal('5.50'), True),
            ('Desserts', 'Chocolate Lava Cake', 'Warm chocolate cake with a molten fudge center.', Decimal('7.00'), True),
        ]
        for cat_name, name, desc, price, avail in foods_data:
            FoodItem.objects.get_or_create(
                name=name,
                defaults={
                    'category': cat_map[cat_name],
                    'description': desc,
                    'price': price,
                    'is_available': avail,
                }
            )

        tables_data = [
            ('T-01', 2, 'AVAILABLE'),
            ('T-02', 4, 'AVAILABLE'),
            ('T-03', 4, 'RESERVED'),
            ('T-04', 6, 'OCCUPIED'),
            ('T-05', 8, 'AVAILABLE'),
        ]
        for t_num, cap, st in tables_data:
            RestaurantTable.objects.get_or_create(
                table_number=t_num,
                defaults={'seating_capacity': cap, 'status': st}
            )

        self.stdout.write(self.style.SUCCESS('Seed data loaded successfully! Admin: admin / Admin1234 | Customer: customer1 / Customer1234'))