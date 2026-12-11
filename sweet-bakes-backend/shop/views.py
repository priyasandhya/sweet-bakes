"""
Views for the public website:
  /                 → the home page (sweet-bakes/index.html)
  /api/products/    → all visible products + categories as JSON (used by products.js)
"""
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from django.views.static import serve

from .models import Category, Product


def home(request):
    return serve(request, 'index.html', document_root=settings.FRONTEND_DIR)


@require_GET
def products_api(request):
    categories = Category.objects.all()
    products = Product.objects.filter(is_active=True).select_related('category').order_by('id')
    return JsonResponse({
        'categories': {c.slug: {'name': c.name, 'icon': c.icon} for c in categories},
        'products': [p.to_dict(request) for p in products],
    })
