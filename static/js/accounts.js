(() => {
    const form = document.getElementById("signupForm");
    if (!form) return;

    const username = document.getElementById("id_username");
    const email = document.getElementById("id_email");
    const password = document.getElementById("id_password1");
    const confirmPassword = document.getElementById("id_password2");
    const role = document.getElementById("id_role");
    const adminCode = document.getElementById("id_admin_code");
    const adminCodeGroup = document.getElementById("adminCodeGroup");

    let usernameTimer = null;
    let emailTimer = null;

    function updateRoleFields() {
        const adminSelected = role.value === "admin";
        adminCodeGroup.hidden = !adminSelected;
        adminCode.required = adminSelected;
        if (!adminSelected) {
            adminCode.value = "";
            adminCode.setCustomValidity("");
        }
    }

    function validatePassword() {
        const value = password.value;
        let message = "";
        if (value.length < 8) {
            message = "Password must contain at least 8 characters.";
        } else if (!/[A-Z]/.test(value)) {
            message = "Password must contain an uppercase letter.";
        } else if (!/[a-z]/.test(value)) {
            message = "Password must contain a lowercase letter.";
        } else if (!/[0-9]/.test(value)) {
            message = "Password must contain a number.";
        }
        password.setCustomValidity(message);
        validatePasswordMatch();
    }

    function validatePasswordMatch() {
        const mismatch = confirmPassword.value && confirmPassword.value !== password.value;
        confirmPassword.setCustomValidity(mismatch ? "Passwords do not match." : "");
    }

    async function checkAvailability(input, endpoint, key, message) {
        const value = input.value.trim();
        if (!value) {
            input.setCustomValidity("");
            return;
        }

        // Validity is held while the server answers, preventing a fast submit
        // from bypassing the availability request.
        input.setCustomValidity("Checking availability...");
        try {
            const response = await fetch(`${endpoint}?${key}=${encodeURIComponent(value)}`, {
                headers: { "X-Requested-With": "XMLHttpRequest" }
            });
            if (!response.ok) throw new Error("Availability check failed");
            const result = await response.json();
            if (input.value.trim() !== value) return;
            input.setCustomValidity(result.taken ? message : "");
        } catch (error) {
            if (input.value.trim() === value) {
                // The server validates again on POST; do not block registration
                // solely because the optional live check could not complete.
                input.setCustomValidity("");
            }
        }
    }

    function scheduleUsernameCheck() {
        window.clearTimeout(usernameTimer);
        username.setCustomValidity("");
        const value = username.value.trim();
        if (value.length < 3 || value.length > 20 || !/^[A-Za-z0-9_]+$/.test(value)) {
            return;
        }
        username.setCustomValidity("Checking username availability...");
        usernameTimer = window.setTimeout(() => {
            checkAvailability(
                username,
                form.dataset.checkUsernameUrl,
                "username",
                "This username is already taken."
            );
        }, 300);
    }

    function scheduleEmailCheck() {
        window.clearTimeout(emailTimer);
        email.setCustomValidity("");
        if (!email.value.trim() || email.validity.typeMismatch || email.validity.valueMissing) {
            return;
        }
        email.setCustomValidity("Checking email availability...");
        emailTimer = window.setTimeout(() => {
            checkAvailability(
                email,
                form.dataset.checkEmailUrl,
                "email",
                "This email is already registered."
            );
        }, 300);
    }

    username.addEventListener("input", scheduleUsernameCheck);
    username.addEventListener("change", scheduleUsernameCheck);
    email.addEventListener("input", scheduleEmailCheck);
    email.addEventListener("change", scheduleEmailCheck);
    password.addEventListener("input", validatePassword);
    password.addEventListener("change", validatePassword);
    confirmPassword.addEventListener("input", validatePasswordMatch);
    confirmPassword.addEventListener("change", validatePasswordMatch);
    role.addEventListener("change", updateRoleFields);

    form.addEventListener("submit", (event) => {
        validatePassword();
        validatePasswordMatch();
        updateRoleFields();
        if (!form.checkValidity()) {
            event.preventDefault();
            form.reportValidity();
        }
    });

    updateRoleFields();
})();
