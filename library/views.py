"""
library/views.py

Everybody adds their own views to THIS file (keep them in separate sections).
Youssef owns: home + the temporary `placeholder` view.

  Ahmed  -> catalogue
  Amr    -> book_details, borrow_book, return_book
  Omar   -> my_books
  Moataz -> admin_books, add_book, edit_book, delete_book
"""

from django.contrib import messages
from django.db import transaction
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.http import require_http_methods, require_POST

from accounts.decorators import role_required

from .forms import AdminBookSearchForm, BookForm, BookSearchForm
from .models import Book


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
def catalogue(request):
    """Display all books, optionally filtered by title, author and category."""
    form = BookSearchForm(request.GET or None)
    books = Book.objects.select_related("borrowed_by").all()

    if form.is_valid():
        title = form.cleaned_data.get("title")
        author = form.cleaned_data.get("author")
        category = form.cleaned_data.get("category")

        if title:
            books = books.filter(title__icontains=title.strip())
        if author:
            books = books.filter(author__icontains=author.strip())
        if category:
            books = books.filter(category__icontains=category)

    books = books.order_by("title", "author")
    return render(
        request,
        "library/catalogue.html",
        {"form": form, "books": books, "results_count": books.count()},
    )


# ============================================ Amr - Details / Borrow / Return
@role_required("user")
def book_details(request, pk):
    book = get_object_or_404(Book, pk=pk)
    return render(request, "library/book_details.html", {"book": book})


@require_POST
@role_required("user")
def borrow_book(request, pk):
    """Borrow a book with one conditional update so two clicks/users cannot
    both win the same copy."""
    book = get_object_or_404(Book, pk=pk)

    with transaction.atomic():
        updated = Book.objects.filter(pk=pk, status="available").update(
            status="borrowed",
            borrowed_by=request.user,
            borrow_date=timezone.localdate(),
        )
        if updated == 0:
            book.refresh_from_db()
            if book.borrowed_by_id == request.user.pk:
                messages.info(request, f"You already have '{book.title}'.")
            else:
                messages.error(request, f"'{book.title}' is not available right now.")
            return redirect("library:book_details", pk=pk)

    book.refresh_from_db()
    messages.success(request, f"You borrowed '{book.title}'. You can return it from My Borrowed Books.")
    return redirect("library:my_books")


@require_POST
@role_required("user")
def return_book(request, pk):
    """Return a book only if the logged-in user is the current borrower."""
    book = get_object_or_404(Book, pk=pk)

    with transaction.atomic():
        updated = Book.objects.filter(
            pk=pk, status="borrowed", borrowed_by=request.user
        ).update(status="available", borrowed_by=None, borrow_date=None)

    if updated == 0:
        if book.borrowed_by_id == request.user.pk:
            messages.info(request, f"'{book.title}' was already returned.")
        elif book.borrowed_by_id is None:
            messages.info(request, f"'{book.title}' is not borrowed.")
        else:
            messages.error(request, f"You can return only '{book.title}' if you borrowed it.")
        return redirect("library:book_details", pk=pk)

    messages.success(request, f"You returned '{book.title}'. Thank you!")
    return redirect("library:my_books")


# ============================================================ Omar - My Books
@role_required("user")
def my_books(request):
    borrowed = (
        Book.objects.filter(status="borrowed", borrowed_by=request.user)
        .select_related("borrowed_by")
        .order_by("-borrow_date", "title")
    )
    return render(request, "library/my_books.html", {"books": borrowed})


# ============================================== Moataz - Admin dashboard CRUD
@role_required("admin")
def admin_books(request):
    form = AdminBookSearchForm(request.GET or None)
    books = Book.objects.select_related("borrowed_by").order_by("pk")
    query = ""

    if form.is_valid():
        query = form.cleaned_data["q"]
    if query:
        match = (
            Q(title__icontains=query)
            | Q(author__icontains=query)
            | Q(category__icontains=query)
        )
        book_id = query.lstrip("#")
        if book_id.isdecimal() and len(book_id) < 19:
            match |= Q(pk=int(book_id))
        books = books.filter(match)

    return render(
        request,
        "library/admin_books.html",
        {"form": form, "books": books, "query": query},
    )


@role_required("admin")
def add_book(request):
    form = BookForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        book = form.save()  # status defaults to Available
        messages.success(request, f"'{book.title}' was added.")
        return redirect("library:admin_books")
    return render(request, "library/book_form.html", {"form": form})


@role_required("admin")
def edit_book(request, pk):
    book = get_object_or_404(Book, pk=pk)
    form = BookForm(request.POST or None, instance=book)
    if request.method == "POST" and form.is_valid():
        book = form.save(commit=False)
        # Save only the form fields, so status/borrower are never overwritten.
        book.save(update_fields=BookForm.Meta.fields)
        messages.success(request, f"'{book.title}' was updated.")
        return redirect("library:admin_books")
    return render(request, "library/book_form.html", {"form": form, "book": book})


@require_http_methods(["GET", "POST"])
@role_required("admin")
def delete_book(request, pk):
    """GET shows the confirmation page; only POST deletes."""
    book = get_object_or_404(Book, pk=pk)
    refusal = f"'{book.title}' can't be deleted because it is currently borrowed."

    if not book.is_available:
        messages.error(request, refusal)
        return redirect("library:admin_books")

    if request.method == "POST":
        # Conditional delete: safe if a user borrows the book at the same moment.
        deleted, _ = Book.objects.filter(pk=pk, status=Book.Status.AVAILABLE).delete()
        if deleted:
            messages.success(request, f"'{book.title}' was deleted.")
        else:
            messages.error(request, refusal)
        return redirect("library:admin_books")

    return render(request, "library/book_confirm_delete.html", {"book": book})
