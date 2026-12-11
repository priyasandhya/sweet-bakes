"""
MODELS = the tables in our database.

Category  1 ──── *  Product
(one category has many products)

After changing this file, always run:
    python manage.py makemigrations
    python manage.py migrate
"""
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models.signals import post_delete, pre_save
from django.dispatch import receiver


class Category(models.Model):
    slug = models.SlugField(unique=True, help_text="Short id used in URLs, e.g. 'cakes'")
    name = models.CharField(max_length=60)
    icon = models.CharField(max_length=40, default='fa-cake-candles', help_text='Font Awesome icon name')
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'categories'

    def __str__(self):
        return self.name


class Product(models.Model):
    TAG_CHOICES = [
        ('', 'No badge'),
        ('Bestseller', 'Bestseller'),
        ('New', 'New'),
        ('Hot', 'Hot'),
        ('Trending', 'Trending'),
        ('Premium', 'Premium'),
        ('Popular', 'Popular'),
        ('Gift', 'Gift'),
        ('Combo', 'Combo'),
        ('Customisable', 'Customisable'),
    ]

    name = models.CharField(max_length=120)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products')
    description = models.TextField()
    price = models.PositiveIntegerField(help_text='Selling price in ₹ (for 0.5 kg if sold by weight)')
    mrp = models.PositiveIntegerField('MRP', help_text='Original price in ₹ (shown crossed out)')
    image = models.ImageField(upload_to='products/')
    tag = models.CharField('Badge', max_length=20, choices=TAG_CHOICES, blank=True)
    by_weight = models.BooleanField('Sold by weight', default=False,
                                    help_text='Customers can choose 0.5 kg / 1 kg / 2 kg')
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=4.5,
                                 validators=[MinValueValidator(0), MaxValueValidator(5)])
    reviews = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField('Visible on website', default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name

    def clean(self):
        # Rule: the selling price can't be higher than the MRP
        if self.price and self.mrp and self.price > self.mrp:
            raise ValidationError({'mrp': 'MRP must be equal to or higher than the price.'})

    @property
    def discount_percent(self):
        return round((self.mrp - self.price) * 100 / self.mrp) if self.mrp else 0

    def to_dict(self, request):
        """Turn the product into the same shape the website's JavaScript expects."""
        return {
            'id': self.id,
            'name': self.name,
            'cat': self.category.slug,
            'price': self.price,
            'mrp': self.mrp,
            'img': request.build_absolute_uri(self.image.url) if self.image else '',
            'rating': float(self.rating),
            'reviews': self.reviews,
            'tag': self.tag,
            'byWeight': self.by_weight,
            'desc': self.description,
        }


# ---- Tidy up photo files so the media folder doesn't fill with unused images ----
@receiver(post_delete, sender=Product)
def delete_photo_with_product(sender, instance, **kwargs):
    if instance.image:
        instance.image.delete(save=False)


@receiver(pre_save, sender=Product)
def delete_old_photo_on_change(sender, instance, **kwargs):
    if not instance.pk:
        return
    old = Product.objects.filter(pk=instance.pk).values_list('image', flat=True).first()
    if old and old != instance.image.name:
        instance.image.storage.delete(old)
