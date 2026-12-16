# TEMPORARY STUB (by Youssef) - Mohamed owns this file.
# Needed only so the project can run (AUTH_USER_MODEL = "accounts.User").
# Mohamed: extend it freely (unique email, validation, ...) but keep the
# class name `User` and the field name `role` with values "user" / "admin".

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        USER = "user", "User"
        ADMIN = "admin", "Admin"

    role = models.CharField(max_length=10, choices=Role.choices, default=Role.USER)
