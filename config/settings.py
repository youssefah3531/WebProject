"""
Django settings for the Book Store (Library) project - IS231 Phase 3.
Owner: Youssef (Project Setup & Shared Layout)
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# ---------------------------------------------------------------- Security
# For the course project this is fine. Do NOT use these values in production.
SECRET_KEY = os.environ.get(
    "DJANGO_SECRET_KEY",
    "django-insecure-change-me-for-the-course-project-only",
)
DEBUG = True
ALLOWED_HOSTS = []

# ------------------------------------------------------------- Applications
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Project apps
    "accounts",   # Mohamed: custom user, signup / login / logout
    "library",    # Ahmed, Amr, Omar, Moataz: books, catalogue, borrow, admin CRUD
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

# --------------------------------------------------------------- Templates
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        # Shared templates live in <project root>/templates/
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# ---------------------------------------------------------------- Database
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

# -------------------------------------------------------- Custom user model
# IMPORTANT: must be set BEFORE the first `migrate`.
AUTH_USER_MODEL = "accounts.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
     "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
    {"NAME": "accounts.validators.StrongPasswordValidator"},
]

# ------------------------------------------------------------ Auth redirects
LOGIN_URL = "accounts:login"            # used by @login_required
LOGIN_REDIRECT_URL = "library:home"
LOGOUT_REDIRECT_URL = "accounts:login"

# Preserve the Phase 2 session behavior.
SESSION_EXPIRE_AT_BROWSER_CLOSE = True

# The Phase 2 project used a four-digit admin signup code. Override this
# environment variable outside the local demo; it is checked only on the server.
ADMIN_SIGNUP_CODE = os.environ.get("ADMIN_SIGNUP_CODE", "0000")

# ----------------------------------------------------- Internationalization
LANGUAGE_CODE = "en-us"
TIME_ZONE = "Africa/Cairo"
USE_I18N = True
USE_TZ = True

# ------------------------------------------------------------ Static files
STATIC_URL = "static/"
STATICFILES_DIRS = [BASE_DIR / "static"]

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
