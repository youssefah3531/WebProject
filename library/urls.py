"""
library/urls.py   (owner: Youssef - everybody only edits THEIR OWN lines)

The URL *names* below are used by the navbar and templates, so please DON'T
rename them. When your view is ready, replace `views.placeholder` on your
line with your real view, e.g.  views.catalogue.
"""

from django.urls import path

from . import views

app_name = "library"

urlpatterns = [
    # ---- Youssef
    path("", views.home, name="home"),

    # ---- Ahmed
    path("books/", views.placeholder, name="catalogue"),            # -> views.catalogue

    # ---- Amr
    path("books/<int:pk>/", views.placeholder, name="book_details"),         # -> views.book_details
    path("books/<int:pk>/borrow/", views.placeholder, name="borrow_book"),   # -> views.borrow_book  (POST)
    path("books/<int:pk>/return/", views.placeholder, name="return_book"),   # -> views.return_book  (POST)

    # ---- Omar
    path("my-books/", views.placeholder, name="my_books"),          # -> views.my_books

    # ---- Moataz
    path("manage/", views.placeholder, name="admin_books"),                       # -> views.admin_books
    path("manage/add/", views.placeholder, name="add_book"),                      # -> views.add_book
    path("manage/<int:pk>/edit/", views.placeholder, name="edit_book"),           # -> views.edit_book
    path("manage/<int:pk>/delete/", views.placeholder, name="delete_book"),       # -> views.delete_book
]
