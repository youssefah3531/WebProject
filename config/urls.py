"""
Main URL configuration.
Owner: Youssef.

  /            -> library app (home, catalogue, details, my books, manage books)
  /accounts/   -> accounts app (signup, login, logout)
  /admin/      -> Django's built-in admin site
"""

from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("accounts/", include("accounts.urls")),
    path("", include("library.urls")),
]
