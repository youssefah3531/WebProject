from django import forms
from django.core.validators import RegexValidator

from .models import Book


class BookSearchForm(forms.Form):
    """Optional catalogue filters; all supplied filters are combined."""

    title = forms.CharField(required=False, max_length=200, label="Title")
    author = forms.CharField(required=False, max_length=150, label="Author")
    category = forms.ChoiceField(
        required=False,
        choices=[("", "All categories"), *Book.Category.choices],
        label="Category",
    )


class BookForm(forms.ModelForm):
    """Add/Edit book. status, borrowed_by and borrow_date are not form fields."""

    title = forms.CharField(min_length=2, max_length=100)
    author = forms.CharField(
        max_length=150,
        validators=[RegexValidator(
            r"^[A-Za-z .\-]+$",
            "Use letters, spaces, dots and hyphens only.",
        )],
        widget=forms.TextInput(attrs={
            "pattern": r"[A-Za-z .\-]+",
            "title": "Letters, spaces, dots and hyphens only",
        }),
    )
    category = forms.ChoiceField(
        choices=[("", "Select a category"), *Book.Category.choices],
    )
    description = forms.CharField(
        min_length=20, max_length=500, widget=forms.Textarea,
    )

    class Meta:
        model = Book
        fields = ["title", "author", "category", "description"]


class AdminBookSearchForm(forms.Form):
    """One search box: title, author, category or ID."""

    q = forms.CharField(
        required=False,
        max_length=100,
        widget=forms.TextInput(attrs={
            "placeholder": "Search books by title, author, category, or ID...",
            "aria-label": "Search books",
        }),
    )
