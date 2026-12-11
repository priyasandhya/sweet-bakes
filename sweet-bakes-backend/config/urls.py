"""
All the URLs of the project.

  /              the website (files from the sweet-bakes folder)
  /api/products/ product data for the website (JSON)
  /dashboard/    our admin dashboard (add / edit / delete products)
  /admin/        Django's built-in admin
  /media/...     uploaded product photos
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

from shop import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('dashboard/', include('shop.urls')),
    path('api/products/', views.products_api, name='api-products'),
    path('', views.home, name='home'),
]

# Uploaded photos (development only; on a real server, the web server does this)
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# The website's HTML, CSS, JS and images (development only)
urlpatterns += [
    re_path(r'^(?!media/|static/)(?P<path>.+\.(?:html|css|js|jpg|jpeg|png|webp|svg|ico))$',
            serve, {'document_root': settings.FRONTEND_DIR}),
]
