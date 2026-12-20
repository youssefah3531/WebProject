from django.conf import settings
from django.db import models


class Book(models.Model):
    """A single library book copy and its current borrowing information."""

    class Category(models.TextChoices):
        FICTION = "fiction", "Fiction"
        TECHNOLOGY = "technology", "Technology"
        SCIENCE = "science", "Science"
        HISTORY = "history", "History"
        BUSINESS = "business", "Business"
        BIOGRAPHY = "biography", "Biography"
        EDUCATION = "education", "Education"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        AVAILABLE = "available", "Available"
        BORROWED = "borrowed", "Borrowed"

    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.OTHER)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.AVAILABLE)
    borrowed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="borrowed_books",
    )
    borrow_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["title", "author"]

    def __str__(self):
        return f"{self.title} by {self.author}"

    @property
    def is_available(self):
        return self.status == self.Status.AVAILABLE
