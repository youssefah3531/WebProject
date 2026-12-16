"""
library/views.py

Everybody adds their own views to THIS file (keep them in separate sections).
Youssef owns: home + the temporary `placeholder` view.

  Ahmed  -> catalogue
  Amr    -> book_details, borrow_book, return_book
  Omar   -> my_books
  Moataz -> admin_books, add_book, edit_book, delete_book
"""

from django.http import HttpResponse
from django.shortcuts import render


# =========================================================== Youssef - Home
def home(request):
    """Landing page (was index.html in Phase 1/2)."""
    return render(request, "library/home.html")


# ============================================ TEMPORARY placeholder (Youssef)
def placeholder(request, *args, **kwargs):
    """
    Temporary page so that every {% url %} in the navbar already works.
    When your real view is ready, change the matching line in
    library/urls.py to point to it (see the comments there).
    """
    return HttpResponse("This page is under construction.")


# ============================================================ Ahmed - Catalogue
# def catalogue(request): ...


# ============================================ Amr - Details / Borrow / Return
# def book_details(request, pk): ...
# def borrow_book(request, pk): ...
# def return_book(request, pk): ...


# ============================================================ Omar - My Books
# def my_books(request): ...


# ============================================== Moataz - Admin dashboard CRUD
# def admin_books(request): ...
# def add_book(request): ...
# def edit_book(request, pk): ...
# def delete_book(request, pk): ...
