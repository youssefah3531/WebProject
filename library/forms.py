from django import forms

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
