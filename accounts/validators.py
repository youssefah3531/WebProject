from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _


class StrongPasswordValidator:
    """Require at least 8 characters, including upper/lowercase and a digit."""

    def validate(self, password, user=None):
        if len(password) < 8:
            raise ValidationError(
                _("Password must contain at least 8 characters."),
                code="password_too_short",
            )
        if not any(char.isupper() for char in password):
            raise ValidationError(
                _("Password must contain at least one uppercase letter."),
                code="password_no_upper",
            )
        if not any(char.islower() for char in password):
            raise ValidationError(
                _("Password must contain at least one lowercase letter."),
                code="password_no_lower",
            )
        if not any(char.isdigit() for char in password):
            raise ValidationError(
                _("Password must contain at least one number."),
                code="password_no_digit",
            )

    def get_help_text(self):
        return _(
            "Your password must contain at least 8 characters, "
            "including an uppercase letter, a lowercase letter and a number."
        )
