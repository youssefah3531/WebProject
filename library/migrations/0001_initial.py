# Initial migration for the library Book model.
import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]

    operations = [
        migrations.CreateModel(
            name="Book",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=200)),
                ("author", models.CharField(max_length=150)),
                ("category", models.CharField(choices=[("fiction", "Fiction"), ("technology", "Technology"), ("science", "Science"), ("history", "History"), ("business", "Business"), ("biography", "Biography"), ("education", "Education"), ("other", "Other")], default="other", max_length=20)),
                ("description", models.TextField(blank=True)),
                ("status", models.CharField(choices=[("available", "Available"), ("borrowed", "Borrowed")], default="available", max_length=10)),
                ("borrow_date", models.DateField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("borrowed_by", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="borrowed_books", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["title", "author"]},
        ),
    ]
