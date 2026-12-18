from django.contrib.auth.models import AbstractUser
from django.core.validators import MinLengthValidator, RegexValidator
from django.db import models
from django.db.models.functions import Lower


class User(AbstractUser):
    """Library account with one of the two roles used by this project."""

    class Role(models.TextChoices):
        USER = "user", "User"
        ADMIN = "admin", "Administrator"

    # Phase 3 username rules: 3-20 characters, letters/digits/underscore.
    username = models.CharField(
        verbose_name="username",
        max_length=20,
        unique=True,
        validators=[
            MinLengthValidator(3),
            RegexValidator(
                regex=r"^[A-Za-z0-9_]+$",
                message="Use only English letters, numbers and underscores.",
            ),
        ],
        error_messages={"unique": "This username is already taken."},
    )
    # Required here (unlike AbstractUser's optional email field).
    email = models.EmailField("email address", blank=False)
    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.USER,
    )

    class Meta:
        verbose_name = "user"
        verbose_name_plural = "users"
        constraints = [
            models.UniqueConstraint(
                Lower("username"), name="acct_user_uname_ci_uniq"
            ),
            models.UniqueConstraint(
                Lower("email"), name="acct_user_email_ci_uniq"
            ),
        ]

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
