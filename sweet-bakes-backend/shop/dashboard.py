"""
DASHBOARD views: only logged-in staff can use them.

  /dashboard/                        product list + stats (search & filter)
  /dashboard/products/new/           add a product
  /dashboard/products/<id>/edit/     edit a product
  /dashboard/products/<id>/delete/   delete a product (asks to confirm first)
  /dashboard/products/<id>/toggle/   show / hide a product on the website
"""
from django.contrib import messages
from django.contrib.auth.decorators import user_passes_test
from django.db.models import Avg, Count, Q
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from .forms import ProductForm
from .models import Category, Product

staff_required = user_passes_test(lambda u: u.is_active and u.is_staff, login_url='dashboard:login')


@staff_required
def home(request):
    q = request.GET.get('q', '').strip()
    cat = request.GET.get('cat', '')
    status = request.GET.get('status', '')

    products = Product.objects.select_related('category')
    if q:
        products = products.filter(Q(name__icontains=q) | Q(description__icontains=q))
    if cat:
        products = products.filter(category__slug=cat)
    if status == 'visible':
        products = products.filter(is_active=True)
    elif status == 'hidden':
        products = products.filter(is_active=False)

    all_products = Product.objects.all()
    stats = {
        'total': all_products.count(),
        'visible': all_products.filter(is_active=True).count(),
        'hidden': all_products.filter(is_active=False).count(),
        'avg_price': all_products.aggregate(a=Avg('price'))['a'] or 0,
    }
    categories = Category.objects.annotate(n=Count('products'))
    return render(request, 'dashboard/home.html', {
        'products': products, 'stats': stats, 'categories': categories,
        'q': q, 'cat': cat, 'status': status,
    })


@staff_required
def product_create(request):
    form = ProductForm(request.POST or None, request.FILES or None)
    if request.method == 'POST' and form.is_valid():
        product = form.save()
        messages.success(request, f'“{product.name}” was added to the shop.')
        return redirect('dashboard:home')
    return render(request, 'dashboard/product_form.html', {'form': form, 'title': 'Add a new product'})


@staff_required
def product_edit(request, pk):
    product = get_object_or_404(Product, pk=pk)
    form = ProductForm(request.POST or None, request.FILES or None, instance=product)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, f'“{product.name}” was updated.')
        return redirect('dashboard:home')
    return render(request, 'dashboard/product_form.html',
                  {'form': form, 'product': product, 'title': f'Edit “{product.name}”'})


@staff_required
def product_delete(request, pk):
    product = get_object_or_404(Product, pk=pk)
    if request.method == 'POST':
        name = product.name
        product.delete()
        messages.success(request, f'“{name}” was deleted.')
        return redirect('dashboard:home')
    return render(request, 'dashboard/product_delete.html', {'product': product})


@staff_required
@require_POST
def product_toggle(request, pk):
    product = get_object_or_404(Product, pk=pk)
    product.is_active = not product.is_active
    product.save(update_fields=['is_active', 'updated_at'])
    state = 'visible on' if product.is_active else 'hidden from'
    messages.info(request, f'“{product.name}” is now {state} the website.')
    return redirect(request.POST.get('next') or 'dashboard:home')
