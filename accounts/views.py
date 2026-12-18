from django.contrib import messages
from django.contrib.auth import get_user_model, logout
from django.contrib.auth.views import LoginView
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_GET, require_POST, require_http_methods

from .forms import EmailOrUsernameAuthenticationForm, SignUpForm

User = get_user_model()


def role_home_url(user):
    """Return the first page appropriate for the authenticated role."""
    if user.role == User.Role.ADMIN:
        return reverse("library:admin_books")
    return reverse("library:catalogue")


@require_http_methods(["GET", "POST"])
def signup(request):
    if request.user.is_authenticated:
        return redirect(role_home_url(request.user))

    form = SignUpForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Your account was created successfully. Please log in.")
        return redirect("accounts:login")

    return render(request, "accounts/signup.html", {"form": form})


class RoleBasedLoginView(LoginView):
    template_name = "accounts/login.html"
    authentication_form = EmailOrUsernameAuthenticationForm
    redirect_authenticated_user = True

    def dispatch(self, request, *args, **kwargs):
        if request.user.is_authenticated:
            return redirect(role_home_url(request.user))
        return super().dispatch(request, *args, **kwargs)

    def get_success_url(self):
        return role_home_url(self.request.user)


@require_POST
def logout_view(request):
    logout(request)
    messages.success(request, "You have been logged out successfully.")
    return redirect("accounts:login")


@require_GET
def check_username(request):
    username = request.GET.get("username", "").strip()
    taken = bool(username) and User.objects.filter(username__iexact=username).exists()
    return JsonResponse({"taken": taken})


@require_GET
def check_email(request):
    email = request.GET.get("email", "").strip()
    taken = bool(email) and User.objects.filter(email__iexact=email).exists()
    return JsonResponse({"taken": taken})
