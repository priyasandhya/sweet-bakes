"""
Automatic tests. Run them with:   python manage.py test
"""
import shutil
import tempfile

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse

from .models import Category, Product

# a tiny valid 1x1 GIF image for upload tests
TINY_GIF = (b'GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00'
            b',\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;')
TEMP_MEDIA = tempfile.mkdtemp()


@override_settings(MEDIA_ROOT=TEMP_MEDIA)
class ShopTests(TestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TEMP_MEDIA, ignore_errors=True)

    def setUp(self):
        self.cat = Category.objects.create(slug='cakes', name='Cakes')
        self.product = Product.objects.create(
            name='Test Cake', category=self.cat, description='Yum', price=100, mrp=120,
            image=SimpleUploadedFile('a.gif', TINY_GIF, content_type='image/gif'))
        self.staff = User.objects.create_user('staff', password='test-pass-123', is_staff=True)
        self.customer = User.objects.create_user('customer', password='test-pass-123')

    def test_api_lists_only_visible_products(self):
        Product.objects.create(name='Secret', category=self.cat, description='x', price=1, mrp=1,
                               image=SimpleUploadedFile('b.gif', TINY_GIF), is_active=False)
        data = self.client.get(reverse('api-products')).json()
        self.assertEqual([p['name'] for p in data['products']], ['Test Cake'])
        self.assertIn('cakes', data['categories'])

    def test_dashboard_needs_staff_login(self):
        self.assertRedirects(self.client.get(reverse('dashboard:home')),
                             reverse('dashboard:login') + '?next=' + reverse('dashboard:home'))
        self.client.login(username='customer', password='test-pass-123')
        self.assertEqual(self.client.get(reverse('dashboard:home')).status_code, 302)

    def test_staff_can_add_edit_and_delete(self):
        self.client.login(username='staff', password='test-pass-123')
        # add
        res = self.client.post(reverse('dashboard:product-create'), {
            'name': 'New Cake', 'category': self.cat.pk, 'description': 'Fresh', 'price': 200, 'mrp': 250,
            'rating': 4.5, 'reviews': 0, 'is_active': 'on', 'tag': '',
            'image': SimpleUploadedFile('c.gif', TINY_GIF, content_type='image/gif')})
        self.assertRedirects(res, reverse('dashboard:home'))
        new = Product.objects.get(name='New Cake')
        # edit
        self.client.post(reverse('dashboard:product-edit', args=[new.pk]), {
            'name': 'New Cake XL', 'category': self.cat.pk, 'description': 'Fresh', 'price': 300, 'mrp': 350,
            'rating': 4.5, 'reviews': 0, 'is_active': 'on', 'tag': 'New'})
        new.refresh_from_db()
        self.assertEqual((new.name, new.price, new.tag), ('New Cake XL', 300, 'New'))
        # delete
        self.client.post(reverse('dashboard:product-delete', args=[new.pk]))
        self.assertFalse(Product.objects.filter(pk=new.pk).exists())

    def test_price_cannot_be_above_mrp(self):
        self.client.login(username='staff', password='test-pass-123')
        res = self.client.post(reverse('dashboard:product-edit', args=[self.product.pk]), {
            'name': 'Test Cake', 'category': self.cat.pk, 'description': 'Yum', 'price': 500, 'mrp': 100,
            'rating': 4.5, 'reviews': 0, 'is_active': 'on', 'tag': ''})
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, 'MRP must be equal to or higher than the price')

    def test_toggle_hides_product(self):
        self.client.login(username='staff', password='test-pass-123')
        self.client.post(reverse('dashboard:product-toggle', args=[self.product.pk]))
        self.product.refresh_from_db()
        self.assertFalse(self.product.is_active)
