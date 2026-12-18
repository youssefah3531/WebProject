from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .forms import SignUpForm

User = get_user_model()


class SignUpFormTests(TestCase):
    def valid_data(self, **overrides):
        data = {
            "username": "mohamed_1",
            "email": "mohamed@example.com",
            "password1": "StrongPass1",
            "password2": "StrongPass1",
            "role": User.Role.USER,
            "admin_code": "",
        }
        data.update(overrides)
        return data

    def test_user_signup_saves_hashed_password_and_no_staff_access(self):
        form = SignUpForm(data=self.valid_data())
        self.assertTrue(form.is_valid(), form.errors)
        user = form.save()
        self.assertTrue(user.check_password("StrongPass1"))
        self.assertNotEqual(user.password, "StrongPass1")
        self.assertEqual(user.role, User.Role.USER)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_admin_signup_requires_correct_code(self):
        data = self.valid_data(username="admin_1", role=User.Role.ADMIN)
        form = SignUpForm(data=data)
        self.assertFalse(form.is_valid())
        self.assertIn("admin_code", form.errors)

        data["admin_code"] = "0000"
        form = SignUpForm(data=data)
        self.assertTrue(form.is_valid(), form.errors)
        user = form.save()
        self.assertEqual(user.role, User.Role.ADMIN)
        self.assertFalse(user.is_staff)

    def test_username_and_email_are_unique_ignoring_case(self):
        User.objects.create_user(
            username="ExistingUser",
            email="same@example.com",
            password="StrongPass1",
        )
        username_form = SignUpForm(data=self.valid_data(username="existinguser"))
        self.assertFalse(username_form.is_valid())
        self.assertIn("username", username_form.errors)

        email_form = SignUpForm(data=self.valid_data(email="SAME@example.com"))
        self.assertFalse(email_form.is_valid())
        self.assertIn("email", email_form.errors)

    def test_weak_password_is_rejected(self):
        form = SignUpForm(
            data=self.valid_data(password1="alllowercase1", password2="alllowercase1")
        )
        self.assertFalse(form.is_valid())
        self.assertIn("password2", form.errors)


class AccountViewTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="reader1",
            email="reader@example.com",
            password="StrongPass1",
            role=User.Role.USER,
        )
        self.admin = User.objects.create_user(
            username="librarian1",
            email="librarian@example.com",
            password="StrongPass1",
            role=User.Role.ADMIN,
        )

    def test_signup_redirects_to_login_and_shows_message(self):
        response = self.client.post(
            reverse("accounts:signup"),
            {
                "username": "new_reader",
                "email": "new@example.com",
                "password1": "StrongPass1",
                "password2": "StrongPass1",
                "role": User.Role.USER,
            },
        )
        self.assertRedirects(response, reverse("accounts:login"))
        self.assertTrue(User.objects.filter(username="new_reader").exists())

    def test_login_accepts_email_and_redirects_by_role(self):
        response = self.client.post(
            reverse("accounts:login"),
            {"username": "READER@example.com", "password": "StrongPass1"},
        )
        self.assertRedirects(response, reverse("library:catalogue"))

        self.client.logout()
        response = self.client.post(
            reverse("accounts:login"),
            {"username": "librarian@example.com", "password": "StrongPass1"},
        )
        self.assertRedirects(response, reverse("library:admin_books"))

    def test_authenticated_user_is_redirected_from_signup_and_login(self):
        self.client.force_login(self.user)
        self.assertRedirects(
            self.client.get(reverse("accounts:signup")),
            reverse("library:catalogue"),
        )
        self.assertRedirects(
            self.client.get(reverse("accounts:login")),
            reverse("library:catalogue"),
        )

    def test_logout_requires_post(self):
        self.client.force_login(self.user)
        self.assertEqual(self.client.get(reverse("accounts:logout")).status_code, 405)
        response = self.client.post(reverse("accounts:logout"))
        self.assertRedirects(response, reverse("accounts:login"))

    def test_username_and_email_availability_endpoints(self):
        username_response = self.client.get(
            reverse("accounts:check_username"), {"username": "READER1"}
        )
        email_response = self.client.get(
            reverse("accounts:check_email"), {"email": "READER@example.com"}
        )
        self.assertEqual(username_response.json(), {"taken": True})
        self.assertEqual(email_response.json(), {"taken": True})
