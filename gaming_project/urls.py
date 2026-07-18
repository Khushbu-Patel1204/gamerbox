"""
URL configuration for gaming_project project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, re_path
from django.views.static import serve
from booking import views
import os
from django.conf import settings

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Booking System URLs
    path('booking', views.booking_view, name='booking'),
    path('booking/get-slots/', views.get_available_slots, name='get_available_slots'),
    path('checkout', views.checkout_view, name='checkout'),
    path('booking-confirmed', views.booking_confirmed_view, name='booking_confirmed'),
    
    # Serve static assets directly from the sintix folder
    re_path(r'^(?P<dir>css|js|images|images_old|fonts|videos)/(?P<path>.*)$', lambda request, dir, path: serve(request, path, document_root=os.path.join(settings.BASE_DIR, 'sintix-full-package', 'sintix', dir))),
    re_path(r'^(?P<path>[^/]+\.(css|js|png|jpg|jpeg|gif|ico|svg|mp4|webp))$', serve, {'document_root': os.path.join(settings.BASE_DIR, 'sintix-full-package', 'sintix')}),

    # Fallback to serve original static HTML pages (for local testing under runserver)
    path('', views.static_page, {'page_name': 'index.html'}, name='home'),
    path('<str:page_name>', views.static_page, name='static_page'),
]
