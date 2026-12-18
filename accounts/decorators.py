from functools import wraps

from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied


def role_required(required_role):
    """Require an authenticated account with the requested library role.

    A visitor is redirected to the login page by login_required. An
    authenticated account with the wrong role receives Django's 403 response.
    """

    def decorator(view_func):
        @login_required
        @wraps(view_func)
        def wrapped_view(request, *args, **kwargs):
            if request.user.role != required_role:
                raise PermissionDenied
            return view_func(request, *args, **kwargs)

        return wrapped_view

    return decorator
