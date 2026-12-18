MOHAMED'S PHASE 3 CONTRIBUTION - ACCOUNTS & AUTHENTICATION

Files added/implemented
- accounts/models.py: Custom User model (AbstractUser), User/Administrator role, username and
  email requirements, and case-insensitive unique database constraints.
- accounts/forms.py: SignUpForm (including password matching through UserCreationForm),
  field validation, email-or-username AuthenticationForm, and admin registration code.
- accounts/validators.py: custom password-strength validator.
- accounts/views.py and accounts/urls.py: sign-up, login, POST logout, and the two
  username/email availability JSON endpoints.
- accounts/decorators.py: role_required() for teammates' protected views.
- accounts/admin.py: registers the custom user model in Django admin.
- accounts/migrations/0002_user_validation_and_case_insensitive_uniqueness.py:
  database constraints and field changes after the existing 0001 migration.
- templates/accounts/login.html and signup.html: Django templates extending base.html.
- static/js/accounts.js: client-side password matching/strength, role-dependent code
  visibility, and live username/email availability checks.

Account routes
- /accounts/signup/                 name: accounts:signup
- /accounts/login/                  name: accounts:login
- /accounts/logout/                 name: accounts:logout (POST only)
- /accounts/check-username/         name: accounts:check_username
- /accounts/check-email/            name: accounts:check_email

Important behavior
- Successful signup redirects to login and shows a success message; it does not log the
  new account in automatically.
- Login accepts either username or email. Both wrong-username and wrong-password cases
  use Django's same generic authentication error.
- After login, role=user goes to library:catalogue; role=admin goes to library:admin_books.
- A logged-in user is redirected away from login/signup. Logout requires POST and CSRF.
- SESSION_EXPIRE_AT_BROWSER_CLOSE is True.
- Self-registration cannot set is_staff or is_superuser. Admin role is a project role;
  it does not grant access to Django's built-in admin site.
- A visitor using Continue as Guest stays anonymous. Protected views should use
  @login_required or @role_required("user") / @role_required("admin"); a guest is not
  a database account and must not get access to protected pages.

Assumption carried over from Phase 2
The previous signup page required the four-digit admin code 0000 for an Admin role.
This behavior is retained but checked on the server now. The code is not included in the
HTML or JavaScript. It is read from the ADMIN_SIGNUP_CODE environment variable; when that
variable is not set, the course/demo default is 0000. Set the environment variable to a
new four-digit code before running the server if the team changes it. This assumption
should also be included in the team's final README.txt.

Run/migration notes
1. Install the project's requirements in the virtual environment.
2. From the folder containing manage.py, run: python manage.py migrate
3. Start with: python manage.py runserver
4. To create the inspection-only Django admin account, run:
   python manage.py createsuperuser

The 0002 migration is included. Do not change AUTH_USER_MODEL after the first migrate.
The team's final README.txt must be completed with the other members' models, URLs,
validation rules, delete/ownership assumptions, and demo credentials.
