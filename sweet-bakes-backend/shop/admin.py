"""Django's built-in admin (/admin/). Our own nicer dashboard is at /dashboard/."""
from django.contrib import admin

from .models import Category, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'icon', 'order']
    prepopulated_fields = {'slug': ['name']}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'price', 'mrp', 'tag', 'is_active', 'updated_at']
    list_filter = ['category', 'is_active', 'tag']
    list_editable = ['price', 'is_active']
    search_fields = ['name', 'description']
