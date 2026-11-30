

const Validation = {
    isEmpty(value) {
        return value === null || value === undefined || String(value).trim() === "";
    },

    isValidEmail(email) {
        if (this.isEmpty(email)) return false;
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return pattern.test(String(email).trim());
    },

    isValidUsername(username) {
        if (this.isEmpty(username)) return false;
        const pattern = /^[a-zA-Z0-9_-]{3,30}$/;
        return pattern.test(String(username).trim());
    },

    isValidPassword(password) {
        if (this.isEmpty(password)) return false;
        return String(password).length >= 8;
    },

    passwordsMatch(password, confirmPassword) {
        return String(password) === String(confirmPassword);
    },

    showError(inputElement, message) {
        if (!inputElement) return;
        this.clearError(inputElement);
        inputElement.classList.add("input-error");

        const error = document.createElement("small");
        error.className = "field-error";
        error.style.color = "#e74c3c";
        error.style.display = "block";
        error.style.marginTop = "4px";
        error.style.fontSize = "0.85rem";
        error.textContent = message;

        const parent = inputElement.closest(".form-group") || inputElement.parentElement;
        parent.appendChild(error);
    },

    clearError(inputElement) {
        if (!inputElement) return;
        inputElement.classList.remove("input-error");
        const parent = inputElement.closest(".form-group") || inputElement.parentElement;
        const existing = parent.querySelector(".field-error");
        if (existing) existing.remove();
    },

    clearAllErrors(form) {
        if (!form) return;
        form.querySelectorAll(".field-error").forEach(el => el.remove());
        form.querySelectorAll(".input-error").forEach(el => el.classList.remove("input-error"));
    },

    showFormMessage(form, message, type = "error") {
        const old = form.querySelector(".form-message");
        if (old) old.remove();

        const msg = document.createElement("p");
        msg.className = `form-message form-message--${type}`;
        msg.style.padding = "10px 14px";
        msg.style.borderRadius = "6px";
        msg.style.marginBottom = "16px";
        msg.style.fontSize = "0.95rem";
        msg.textContent = message;

        if (type === "error") {
            msg.style.background = "#fdecea";
            msg.style.color = "#c0392b";
            msg.style.border = "1px solid #f5c6cb";
        } else {
            msg.style.background = "#e8f8f0";
            msg.style.color = "#1e8449";
            msg.style.border = "1px solid #a9dfbf";
        }

        form.insertBefore(msg, form.firstChild);
    },

    validateSignupForm(form) {
        this.clearAllErrors(form);

        const username = form.querySelector("#username")?.value.trim() || "";
        const email = form.querySelector("#email")?.value.trim() || "";
        const password = form.querySelector("#password")?.value || "";
        const confirmPassword = form.querySelector("#confirmPassword")?.value || "";
       const roleSelect = form.querySelector("#accountType");
        const role = roleSelect ? roleSelect.value : "User";

        const adminCode =
            form.querySelector("#adminCode")?.value.trim() || "";

        let isValid = true;

        if (this.isEmpty(username)) {
            this.showError(form.querySelector("#username"), "Username is required.");
            isValid = false;
        } else if (!this.isValidUsername(username)) {
            this.showError(form.querySelector("#username"), "Username must be 3-30 characters (letters, numbers, _ or - only).");
            isValid = false;
        }

        if (this.isEmpty(email)) {
            this.showError(form.querySelector("#email"), "Email is required.");
            isValid = false;
        } else if (!this.isValidEmail(email)) {
            this.showError(form.querySelector("#email"), "Please enter a valid email address.");
            isValid = false;
        }

        if (this.isEmpty(password)) {
            this.showError(form.querySelector("#password"), "Password is required.");
            isValid = false;
        } else if (!this.isValidPassword(password)) {
            this.showError(form.querySelector("#password"), "Password must be at least 8 characters.");
            isValid = false;
        }

        if (this.isEmpty(confirmPassword)) {
            this.showError(form.querySelector("#confirmPassword"), "Please confirm your password.");
            isValid = false;
        } else if (!this.passwordsMatch(password, confirmPassword)) {
            this.showError(form.querySelector("#confirmPassword"), "Passwords do not match.");
            isValid = false;
        }

        if (role.toLowerCase() === "admin") {

        if (this.isEmpty(adminCode)) {

            this.showError(
                form.querySelector("#adminCode"),
                "Admin code is required."
            );

            isValid = false;

        } else if (adminCode !== "0000") {

            this.showError(
                form.querySelector("#adminCode"),
                "Incorrect admin code."
            );

            isValid = false;
        }
    }

    if (!isValid) return { valid: false };

        return {
            valid: true,
            data: {
                username,
                email,
                password,
                role: role.toLowerCase() === "admin" ? "admin" : "user", 
                adminCode
            }
        };
    },

    validateLoginForm(form) {
        this.clearAllErrors(form);

        const username = form.querySelector("#username")?.value.trim() || "";
        const password = form.querySelector("#password")?.value || "";

        let isValid = true;

        if (this.isEmpty(username)) {
            this.showError(form.querySelector("#username"), "Username is required.");
            isValid = false;
        }

        if (this.isEmpty(password)) {
            this.showError(form.querySelector("#password"), "Password is required.");
            isValid = false;
        }

        if (!isValid) return { valid: false };

        return {
            valid: true,
            data: { username, password }
        };
    }
};