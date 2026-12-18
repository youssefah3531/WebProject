from django import forms
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.core.validators import RegexValidator

User = get_user_model()


class SignUpForm(UserCreationForm):
    email = forms.EmailField(
        required=True,
        widget=forms.EmailInput(
            attrs={"placeholder": "you@example.com", "autocomplete": "email"}
        ),
    )
    role = forms.ChoiceField(
        choices=User.Role.choices,
        required=True,
        widget=forms.Select(attrs={"id": "id_role"}),
    )
    # The Phase 2 project used a 4-digit admin code. The server now verifies it;
    # the real value is read from settings/environment and is not sent to HTML.
    admin_code = forms.CharField(
        required=False,
        min_length=4,
        max_length=4,
        validators=[
            RegexValidator(
                regex=r"^\d{4}$",
                message="The admin code must contain exactly 4 digits.",
            )
        ],
        widget=forms.PasswordInput(
            attrs={
                "placeholder": "Enter admin code",
                "inputmode": "numeric",
                "maxlength": "4",
                "autocomplete": "off",
            },
            render_value=False,
        ),
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["password1"].widget.attrs.update(
            {"minlength": "8", "autocomplete": "new-password", "placeholder": "At least 8 characters"}
        )
        self.fields["password2"].widget.attrs.update(
            {"minlength": "8", "autocomplete": "new-password", "placeholder": "Enter your password again"}
        )

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("username", "email", "role")
        widgets = {
            "username": forms.TextInput(
                attrs={
                    "placeholder": "Choose a username",
                    "autocomplete": "username",
                    "minlength": "3",
                    "maxlength": "20",
                    "pattern": "[A-Za-z0-9_]+",
                    "title": "Use 3-20 English letters, numbers or underscores.",
                }
            ),
        }

    def clean_username(self):
        username = self.cleaned_data["username"].strip()
        if User.objects.filter(username__iexact=username).exclude(
            pk=self.instance.pk
        ).exists():
            raise forms.ValidationError("This username is already taken.")
        return username

    def clean_email(self):
        email = self.cleaned_data["email"].strip()
        if User.objects.filter(email__iexact=email).exclude(
            pk=self.instance.pk
        ).exists():
            raise forms.ValidationError("This email is already registered.")
        return email

    def clean(self):
        cleaned_data = super().clean()
        role = cleaned_data.get("role")
        admin_code = cleaned_data.get("admin_code", "")

        if role == User.Role.ADMIN:
            expected_code = str(settings.ADMIN_SIGNUP_CODE)
            if not admin_code:
                self.add_error("admin_code", "Admin code is required for administrators.")
            elif admin_code != expected_code:
                self.add_error("admin_code", "The admin code is incorrect.")

        return cleaned_data

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data["email"]
        user.role = self.cleaned_data["role"]
        # Self-registration must never grant Django admin-site privileges.
        user.is_staff = False
        user.is_superuser = False
        if commit:
            user.save()
            self.save_m2m()
        return user


class EmailOrUsernameAuthenticationForm(AuthenticationForm):
    """Django's AuthenticationForm, accepting either username or email."""

    username = forms.CharField(
        label="Username or Email",
        widget=forms.TextInput(
            attrs={
                "autofocus": True,
                "autocomplete": "username",
                "placeholder": "Enter your username or email",
            }
        ),
    )

    def clean(self):
        username_or_email = self.cleaned_data.get("username")
        password = self.cleaned_data.get("password")

        if username_or_email and password:
            login_username = username_or_email.strip()
            if "@" in login_username:
                matching_user = User.objects.filter(
                    email__iexact=login_username
                ).only("username").first()
                if matching_user is not None:
                    login_username = matching_user.get_username()

            from django.contrib.auth import authenticate

            self.user_cache = authenticate(
                self.request,
                username=login_username,
                password=password,
            )
            if self.user_cache is None:
                raise self.get_invalid_login_error()
            self.confirm_login_allowed(self.user_cache)

        return self.cleaned_data
