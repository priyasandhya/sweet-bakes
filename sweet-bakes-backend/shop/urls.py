from django.contrib.auth import views as auth_views
from django.urls import path

from . import dashboard
from .forms import StaffLoginForm

app_name = 'dashboard'

urlpatterns = [
    path('', dashboard.home, name='home'),
    path('login/', auth_views.LoginView.as_view(
        template_name='dashboard/login.html', authentication_form=StaffLoginForm,
        redirect_authenticated_user=True), name='login'),
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path('products/new/', dashboard.product_create, name='product-create'),
    path('products/<int:pk>/edit/', dashboard.product_edit, name='product-edit'),
    path('products/<int:pk>/delete/', dashboard.product_delete, name='product-delete'),
    path('products/<int:pk>/toggle/', dashboard.product_toggle, name='product-toggle'),
]
