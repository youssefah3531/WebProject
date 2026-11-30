

const Auth = {

    isUsernameTaken(username) {
        const users = Storage.getUsers();
        return users.some(
            u => u.username.toLowerCase() === String(username).toLowerCase()
        );
    },

    isEmailTaken(email) {
        const users = Storage.getUsers();
        return users.some(
            u => u.email.toLowerCase() === String(email).toLowerCase()
        );
    },

    findUserByUsername(username) {
        const users = Storage.getUsers();
        return users.find(
            u => u.username.toLowerCase() === String(username).toLowerCase()
        );
    },

    findUserByEmail(email) {
        const users = Storage.getUsers();
        return users.find(
            u => u.email.toLowerCase() === String(email).toLowerCase()
        );
    },

    registerUser({ username, email, password, role, adminCode }) {

        const normalizedRole =
            String(role).toLowerCase() === "admin" ? "admin" : "user";

        if (normalizedRole === "admin" && adminCode !== "0000") {
            return {
                success: false,
                message: "The admin code is incorrect."
            };
        }

        if (this.isUsernameTaken(username)) {
            return {
                success: false,
                message: "This username is already taken."
            };
        }

        if (this.isEmailTaken(email)) {
            return {
                success: false,
                message: "This email is already registered."
            };
        }

        const newUser = {
            id: Date.now().toString(),
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password: password,
            role: normalizedRole,
            createdAt: new Date().toISOString()
        };

        Storage.addUser(newUser);

        return { success: true, user: newUser };
    },  

    login(usernameOrEmail, password) {

        const loginValue = String(usernameOrEmail || "").trim();

        const user =
            this.findUserByUsername(loginValue) ||
            this.findUserByEmail(loginValue);

        if (!user) {
            return {
                success: false,
                message: "Invalid username or password."
            };
        }

        if (user.password !== password) {
            return {
                success: false,
                message: "Invalid username or password."
            };
        }

        Storage.setCurrentUser(user);

        return { success: true, user };
    },
    
    loginAsGuest() {

        const guestUser = {
            id: "guest",
            username: "Guest",
            email: "",
            role: "guest"
        };

        Storage.setCurrentUser(guestUser);

        window.location.href = "index.html";
    },

    logout() {
        Storage.logout();
        window.location.href = "login.html";
    },

    getCurrentUser() {
        return Storage.getCurrentUser();
    },

    isLoggedIn() {
        return !!this.getCurrentUser();
    },

    hasRole(role) {
        const user = this.getCurrentUser();
        return user && user.role === role;
    },

    redirectByRole(user) {
        if (user.role === "admin") {
            window.location.href = "admin.html";
        } else {
            window.location.href = "index.html";
        }
    },

   
    requireAuth(requiredRole = null) {
        const user = this.getCurrentUser();

        if (!user) {
            window.location.href = "login.html";
            return null;
        }

        if (requiredRole && user.role !== requiredRole) {
            window.location.href = "index.html";
            return null;
        }

        return user;
    },

    
    redirectIfLoggedIn() {
        const user = this.getCurrentUser();
        if (user) {
            this.redirectByRole(user);
        }
    }
};


document.addEventListener("DOMContentLoaded", function () {
    
    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
        Auth.redirectIfLoggedIn();
        const roleSelect = signupForm.querySelector("#accountType");
        const adminCodeGroup = signupForm.querySelector("#adminCodeGroup");
        const adminCodeInput = signupForm.querySelector("#adminCode");

        function updateAdminCodeVisibility() {

            const isAdmin =
                roleSelect.value.toLowerCase() === "admin";

            adminCodeGroup.hidden = !isAdmin;
            adminCodeInput.required = isAdmin;

            if (!isAdmin) {
                adminCodeInput.value = "";
                Validation.clearError(adminCodeInput);
            }
        }

        roleSelect.addEventListener("change", updateAdminCodeVisibility);

        updateAdminCodeVisibility();

        signupForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const result = Validation.validateSignupForm(signupForm);
            if (!result.valid) return;

            
            if (Auth.isUsernameTaken(result.data.username)) {
                Validation.showError(
                    signupForm.querySelector("#username"),
                    "This username is already taken."
                );
                return;
            }
            if (Auth.isEmailTaken(result.data.email)) {
                Validation.showError(
                    signupForm.querySelector("#email"),
                    "This email is already registered."
                );
                return;
            }

            const reg = Auth.registerUser(result.data);
            if (!reg.success) {
                Validation.showFormMessage(signupForm, reg.message, "error");
                return;
            }

            Validation.showFormMessage(
                signupForm,
                "Account created successfully! Redirecting to login...",
                "success"
            );
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1200);
        });
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        Auth.redirectIfLoggedIn();

        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const result = Validation.validateLoginForm(loginForm);
            if (!result.valid) return;

            const loginResult = Auth.login(
                result.data.username,
                result.data.password
            );

            if (!loginResult.success) {
                Validation.showFormMessage(loginForm, loginResult.message, "error");
                return;
            }

            Validation.showFormMessage(loginForm, "Login successful! Redirecting...", "success");

            setTimeout(() => {
                Auth.redirectByRole(loginResult.user);
            }, 800);
        });
    }
    const guestLoginBtn = document.getElementById("guestLoginBtn");

    if (guestLoginBtn) {
        guestLoginBtn.addEventListener("click", function () {
            Auth.loginAsGuest();
        });
    }
});
