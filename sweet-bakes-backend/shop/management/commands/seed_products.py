"""
Fill the database with the starting categories and products
(the same ones that were in sweet-bakes/js/products.js).

Run:   python manage.py seed_products
       python manage.py seed_products --reset    (delete all products first)
"""
from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand

from shop.models import Category, Product

CATEGORIES = [
    ('cakes', 'Cakes & Pastries', 'fa-cake-candles'),
    ('theme', 'Theme Cakes', 'fa-wand-magic-sparkles'),
    ('desserts', 'Desserts', 'fa-ice-cream'),
    ('cookies', 'Biscuits & Cookies', 'fa-cookie-bite'),
]

# name, category, price, mrp, image, rating, reviews, tag, by_weight, description
PRODUCTS = [
    ('Chocolate Truffle Cake', 'cakes', 649, 799, 'bake3.jpg', 4.8, 1240, 'Bestseller', True,
     'Layers of moist dark-chocolate sponge filled with silky truffle ganache and finished with chocolate shavings.'),
    ('Classic Red Velvet', 'cakes', 749, 899, 'redvelvet.jpg', 4.9, 980, 'Bestseller', True,
     'Velvety crimson sponge with a whisper of cocoa, layered with tangy cream-cheese frosting.'),
    ('Strawberry Bliss Cake', 'cakes', 599, 699, 'strawberry.jpg', 4.7, 640, 'New', True,
     'Fluffy vanilla sponge, fresh strawberry compote and clouds of whipped cream.'),
    ('Choco Ball Celebration', 'cakes', 899, 1049, 'bake2.jpg', 4.8, 410, 'Premium', True,
     'Rich chocolate buttercream cake crowned with milk and white chocolate pearls.'),
    ('Chocolava Cake', 'cakes', 129, 159, 'chocolava.jpg', 4.9, 2210, 'Hot', False,
     'A warm chocolate cake with a gooey molten centre. Best served warm!'),
    ('Dream Cake', 'theme', 999, 1199, 'dreamcake.jpg', 4.8, 530, 'Trending', True,
     'Our signature dreamy celebration cake with layers of mousse, cream and crunchy praline.'),
    ('Designer Custom Cake', 'theme', 1499, 1799, 'customisedcake.jpg', 4.9, 312, 'Customisable', True,
     'A one-of-a-kind cake designed around your theme: birthdays, anniversaries, baby showers and more.'),
    ('Birthday Surprise Box', 'theme', 1199, 1399, 'cupcakes.jpg', 4.6, 205, 'Gift', False,
     'A party box of 6 frosted cupcakes, candles and a greeting card. Perfect for surprises.'),
    ('Mini Cheesecake', 'desserts', 199, 249, 'minicheesecake.jpg', 4.7, 760, 'Bestseller', False,
     'Creamy New-York-style baked cheesecake on a buttery biscuit base.'),
    ('Dessert Jar Combo', 'desserts', 349, 449, 'deserts.jpg', 4.6, 330, 'Combo', False,
     'Three layered dessert jars: tiramisu, chocolate mousse and berry cheesecake.'),
    ('Cupcake Box (6 pcs)', 'desserts', 399, 479, 'cupcakes.jpg', 4.8, 890, 'Popular', False,
     'Six soft cupcakes swirled with buttercream in assorted flavours.'),
    ('Choco Chip Cookies', 'cookies', 249, 299, 'cookies.jpg', 4.8, 1430, 'Bestseller', False,
     'Crispy edges, chewy centres and loaded with Belgian chocolate chips (pack of 10).'),
    ('Assorted Cookie Tin', 'cookies', 549, 649, 'cookies.jpg', 4.7, 420, 'Gift', False,
     'A keepsake tin of butter, oatmeal-raisin, almond and double-chocolate cookies.'),
]


class Command(BaseCommand):
    help = 'Add the starting categories and products to the database'

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true', help='Delete all products first')

    def handle(self, *args, **options):
        for i, (slug, name, icon) in enumerate(CATEGORIES):
            Category.objects.update_or_create(slug=slug, defaults={'name': name, 'icon': icon, 'order': i})

        if options['reset']:
            for p in Product.objects.all():
                p.delete()  # one by one, so their photo files are removed too
        elif Product.objects.exists():
            self.stdout.write(self.style.WARNING('Products already exist. Use --reset to start over.'))
            return

        images_dir = settings.FRONTEND_DIR / 'images'
        for name, cat, price, mrp, img, rating, reviews, tag, by_weight, desc in PRODUCTS:
            product = Product(name=name, category=Category.objects.get(slug=cat), price=price, mrp=mrp,
                              rating=rating, reviews=reviews, tag=tag, by_weight=by_weight, description=desc)
            with open(images_dir / img, 'rb') as f:
                product.image.save(img, File(f), save=False)  # copies the photo into media/products/
            product.save()

        self.stdout.write(self.style.SUCCESS(f'Added {len(PRODUCTS)} products in {len(CATEGORIES)} categories.'))
