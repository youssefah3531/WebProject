# TEMPORARY STUB (by Youssef) - Mohamed replaces this whole file.
# Keep these URL names: signup, login, logout (the navbar uses them).
from django.urls import path

from . import views

app_name = "accounts"

urlpatterns = [
    path("signup/", views.placeholder, name="signup"),
    path("login/", views.placeholder, name="login"),
    path("logout/", views.placeholder, name="logout"),   # must accept POST
]
