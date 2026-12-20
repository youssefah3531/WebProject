from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .models import Book

User = get_user_model()


class BorrowReturnTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="reader1",
            email="reader@example.com",
            password="StrongPass1",
        )
        self.book = Book.objects.create(
            title="Clean Code",
            author="Robert C. Martin",
            category="technology",
            description="A handbook of agile software craftsmanship.",
        )

    def test_borrow_sets_borrower_and_date(self):
        self.client.force_login(self.user)
        response = self.client.post(reverse("library:borrow_book", args=[self.book.pk]))
        self.assertRedirects(response, reverse("library:my_books"))
        self.book.refresh_from_db()
        self.assertEqual(self.book.status, "borrowed")
        self.assertEqual(self.book.borrowed_by, self.user)
        self.assertIsNotNone(self.book.borrow_date)

    def test_borrow_twice_shows_already_borrowed(self):
        other = User.objects.create_user(
            username="reader2",
            email="reader2@example.com",
            password="StrongPass1",
        )
        self.client.force_login(self.user)
        self.client.post(reverse("library:borrow_book", args=[self.book.pk]))

        self.client.force_login(other)
        response = self.client.post(reverse("library:borrow_book", args=[self.book.pk]))
        self.assertRedirects(response, reverse("library:book_details", args=[self.book.pk]))
        self.book.refresh_from_db()
        self.assertEqual(self.book.borrowed_by, self.user)

    def test_return_only_by_borrower(self):
        self.client.force_login(self.user)
        self.client.post(reverse("library:borrow_book", args=[self.book.pk]))

        other = User.objects.create_user(
            username="reader3",
            email="reader3@example.com",
            password="StrongPass1",
        )
        self.client.force_login(other)
        response = self.client.post(reverse("library:return_book", args=[self.book.pk]))
        self.assertRedirects(response, reverse("library:book_details", args=[self.book.pk]))
        self.book.refresh_from_db()
        self.assertEqual(self.book.status, "borrowed")
        self.assertEqual(self.book.borrowed_by, self.user)

    def test_borrower_can_return_own_book(self):
        self.client.force_login(self.user)
        self.client.post(reverse("library:borrow_book", args=[self.book.pk]))
        response = self.client.post(reverse("library:return_book", args=[self.book.pk]))
        self.assertRedirects(response, reverse("library:my_books"))
        self.book.refresh_from_db()
        self.assertEqual(self.book.status, "available")
        self.assertIsNone(self.book.borrowed_by)
        self.assertIsNone(self.book.borrow_date)

    def test_my_books_only_shows_current_users_borrows(self):
        other_book = Book.objects.create(
            title="Refactoring",
            author="Martin Fowler",
            category="technology",
            description="Improving the design of existing code.",
        )
        self.client.force_login(self.user)
        self.client.post(reverse("library:borrow_book", args=[self.book.pk]))

        response = self.client.get(reverse("library:my_books"))
        self.assertContains(response, "Clean Code")
        self.assertNotContains(response, "Refactoring")

    def test_my_books_empty_state_when_nothing_borrowed(self):
        self.client.force_login(self.user)
        response = self.client.get(reverse("library:my_books"))
        self.assertContains(response, "You have no borrowed books")

    def test_borrow_is_post_only(self):
        response = self.client.get(reverse("library:borrow_book", args=[self.book.pk]))
        self.assertEqual(response.status_code, 405)

    def test_return_is_post_only(self):
        response = self.client.get(reverse("library:return_book", args=[self.book.pk]))
        self.assertEqual(response.status_code, 405)

    def test_unknown_book_returns_404(self):
        self.client.force_login(self.user)
        response = self.client.get(reverse("library:book_details", args=[9999]))
        self.assertEqual(response.status_code, 404)

    def test_guest_is_redirected_to_login_everywhere(self):
        login = reverse("accounts:login")
        for url in (
            reverse("library:book_details", args=[self.book.pk]),
            reverse("library:my_books"),
        ):
            self.assertIn(login, self.client.get(url).url)
        for url in (
            reverse("library:borrow_book", args=[self.book.pk]),
            reverse("library:return_book", args=[self.book.pk]),
        ):
            self.assertIn(login, self.client.post(url).url)
        self.book.refresh_from_db()
        self.assertEqual(self.book.status, "available")

    def test_admin_gets_403_everywhere(self):
        admin = User.objects.create_user(
            username="librarian1",
            email="librarian@example.com",
            password="StrongPass1",
            role=User.Role.ADMIN,
        )
        self.client.force_login(admin)
        self.assertEqual(
            self.client.get(reverse("library:book_details", args=[self.book.pk])).status_code, 403)
        self.assertEqual(self.client.get(reverse("library:my_books")).status_code, 403)
        self.assertEqual(
            self.client.post(reverse("library:borrow_book", args=[self.book.pk])).status_code, 403)
        self.assertEqual(
            self.client.post(reverse("library:return_book", args=[self.book.pk])).status_code, 403)
        self.book.refresh_from_db()
        self.assertEqual(self.book.status, "available")
        self.assertIsNone(self.book.borrowed_by)

    def test_borrowed_message_is_shown_once_on_my_books(self):
        self.client.force_login(self.user)
        response = self.client.post(
            reverse("library:borrow_book", args=[self.book.pk]), follow=True)
        self.assertContains(response, "You borrowed", count=1)


class BookDetailsTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="reader1",
            email="reader@example.com",
            password="StrongPass1",
        )
        self.other = User.objects.create_user(
            username="reader2",
            email="reader2@example.com",
            password="StrongPass1",
        )
        self.book = Book.objects.create(
            title="Clean Code",
            author="Robert C. Martin",
            category="technology",
            description="A handbook of agile software craftsmanship.",
        )
        self.url = reverse("library:book_details", args=[self.book.pk])

    def test_details_shows_all_fields(self):
        self.client.force_login(self.user)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Clean Code")
        self.assertContains(response, "Robert C. Martin")
        self.assertContains(response, "Technology")
        self.assertContains(response, "A handbook of agile software craftsmanship.")
        self.assertContains(response, "Available")

    def test_available_book_shows_borrow_button_only(self):
        self.client.force_login(self.user)
        response = self.client.get(self.url)
        self.assertContains(response, "Borrow this book")
        self.assertNotContains(response, "Return this book")

    def test_holder_sees_return_instead_of_borrow(self):
        self.client.force_login(self.user)
        self.client.post(reverse("library:borrow_book", args=[self.book.pk]))
        response = self.client.get(self.url)
        self.assertContains(response, "Return this book")
        self.assertNotContains(response, "Borrow this book")

    def test_other_user_sees_neither_button_on_borrowed_book(self):
        self.client.force_login(self.user)
        self.client.post(reverse("library:borrow_book", args=[self.book.pk]))
        self.client.force_login(self.other)
        response = self.client.get(self.url)
        self.assertNotContains(response, "Borrow this book")
        self.assertNotContains(response, "Return this book")


class BookCatalogueTests(TestCase):
    def setUp(self):
        self.clean_code = Book.objects.create(
            title="Clean Code", author="Robert C. Martin", category="technology",
            description="A handbook of software craftsmanship.",
        )
        self.dune = Book.objects.create(
            title="Dune", author="Frank Herbert", category="fiction",
            description="A science fiction novel.",
        )
        self.clean_architecture = Book.objects.create(
            title="Clean Architecture", author="Robert C. Martin", category="technology",
        )

    def test_catalogue_displays_all_books_and_count(self):
        response = self.client.get(reverse("library:catalogue"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["results_count"], 3)
        self.assertContains(response, "Clean Code")
        self.assertContains(response, "Dune")

    def test_title_search_is_case_insensitive(self):
        response = self.client.get(reverse("library:catalogue"), {"title": "CLEAN"})
        self.assertEqual(response.context["results_count"], 2)
        self.assertContains(response, "Clean Code")
        self.assertContains(response, "Clean Architecture")
        self.assertNotContains(response, "Dune")

    def test_author_search_is_case_insensitive(self):
        response = self.client.get(reverse("library:catalogue"), {"author": "robert"})
        self.assertEqual(response.context["results_count"], 2)

    def test_category_search(self):
        response = self.client.get(reverse("library:catalogue"), {"category": "fiction"})
        self.assertEqual(response.context["results_count"], 1)
        self.assertContains(response, "Dune")

    def test_filters_are_combined(self):
        response = self.client.get(
            reverse("library:catalogue"),
            {"title": "clean", "author": "martin", "category": "technology"},
        )
        self.assertEqual(response.context["results_count"], 2)
        response = self.client.get(
            reverse("library:catalogue"),
            {"title": "clean", "author": "herbert", "category": "technology"},
        )
        self.assertEqual(response.context["results_count"], 0)
        self.assertContains(response, "No books found")

    def test_empty_search_shows_all_books(self):
        response = self.client.get(reverse("library:catalogue"), {"title": "", "author": ""})
        self.assertEqual(response.context["results_count"], 3)
