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
    path("books/<int:pk>/", views.book_details, name="book_details"),
    path("books/<int:pk>/borrow/", views.borrow_book, name="borrow_book"),   # POST
    path("books/<int:pk>/return/", views.return_book, name="return_book"),   # POST

    # ---- Omar
    path("my-books/", views.my_books, name="my_books"),

    # ---- Moataz
    path("manage/", views.placeholder, name="admin_books"),                       # -> views.admin_books
    path("manage/add/", views.placeholder, name="add_book"),                      # -> views.add_book
    path("manage/<int:pk>/edit/", views.placeholder, name="edit_book"),           # -> views.edit_book
    path("manage/<int:pk>/delete/", views.placeholder, name="delete_book"),       # -> views.delete_book
]
