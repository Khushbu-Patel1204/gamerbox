// login.js
document.addEventListener('DOMContentLoaded', function() {
    // Form and Tab elements
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const linkToRegister = document.getElementById('link-to-register');
    const linkToLogin = document.getElementById('link-to-login');
    
    // Alert elements
    const successAlert = document.getElementById('success-alert');
    const successAlertText = document.getElementById('success-alert-text');

    // Inputs - Login
    const loginEmail = document.getElementById('login-email');
    const loginPassword = document.getElementById('login-password');
    const loginEmailError = document.getElementById('login-email-error');
    const loginPasswordError = document.getElementById('login-password-error');

    // Inputs - Register
    const regFirstName = document.getElementById('register-first-name');
    const regLastName = document.getElementById('register-last-name');
    const regEmail = document.getElementById('register-email');
    const regPassword = document.getElementById('register-password');
    const regConfirmPassword = document.getElementById('register-confirm-password');
    
    const regFirstNameError = document.getElementById('register-first-name-error');
    const regLastNameError = document.getElementById('register-last-name-error');
    const regEmailError = document.getElementById('register-email-error');
    const regPasswordError = document.getElementById('register-password-error');
    const regConfirmPasswordError = document.getElementById('register-confirm-password-error');

    // Toggle forms logic
    function showLoginForm() {
        tabLogin.classList.add('active-tab');
        tabRegister.classList.remove('active-tab');
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        resetFormErrors();
        hideAlert();
    }

    function showRegisterForm() {
        tabRegister.classList.add('active-tab');
        tabLogin.classList.remove('active-tab');
        registerForm.style.display = 'block';
        loginForm.style.display = 'none';
        resetFormErrors();
        hideAlert();
    }

    // Reset error classes and text displays
    function resetFormErrors() {
        const inputs = document.querySelectorAll('.form-control-custom');
        const errors = document.querySelectorAll('.invalid-feedback-custom');
        
        inputs.forEach(input => {
            input.classList.remove('is-invalid');
        });
        errors.forEach(err => {
            err.style.display = 'none';
        });
    }

    // Helper functions for alerts
    function showAlert(message) {
        successAlertText.textContent = message;
        successAlert.style.display = 'flex';
        successAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function hideAlert() {
        successAlert.style.display = 'none';
        successAlertText.textContent = '';
    }

    // Helper function for toggling input validation classes
    function toggleError(inputEl, errorEl, hasError, customMessage = "") {
        if (hasError) {
            inputEl.classList.add('is-invalid');
            if (customMessage) {
                errorEl.textContent = customMessage;
            }
            errorEl.style.display = 'block';
        } else {
            inputEl.classList.remove('is-invalid');
            errorEl.style.display = 'none';
        }
    }

    // Email format validator regex
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase().trim());
    }

    // Attach Switch Events
    tabLogin.addEventListener('click', showLoginForm);
    linkToLogin.addEventListener('click', function(e) {
        e.preventDefault();
        showLoginForm();
    });

    tabRegister.addEventListener('click', showRegisterForm);
    linkToRegister.addEventListener('click', function(e) {
        e.preventDefault();
        showRegisterForm();
    });

    // Login Submission Validation
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        hideAlert();
        resetFormErrors();

        let isValid = true;
        const emailVal = loginEmail.value.trim();
        const passwordVal = loginPassword.value;

        // Validate Email
        if (!emailVal) {
            toggleError(loginEmail, loginEmailError, true, "Email address is required.");
            isValid = false;
        } else if (!validateEmail(emailVal)) {
            toggleError(loginEmail, loginEmailError, true, "Please enter a valid email address.");
            isValid = false;
        }

        // Validate Password
        if (!passwordVal) {
            toggleError(loginPassword, loginPasswordError, true, "Password is required.");
            isValid = false;
        } else if (passwordVal.length < 8) {
            toggleError(loginPassword, loginPasswordError, true, "Password must be at least 8 characters.");
            isValid = false;
        }

        if (isValid) {
            console.log("Login Form Submitted Successfully:", { email: emailVal });
            showAlert("Success! You are now logged in (Simulation).");
            
            // Clear inputs
            loginEmail.value = '';
            loginPassword.value = '';
        }
    });

    // Register Submission Validation
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        hideAlert();
        resetFormErrors();

        let isValid = true;
        const firstNameVal = regFirstName.value.trim();
        const lastNameVal = regLastName.value.trim();
        const emailVal = regEmail.value.trim();
        const passwordVal = regPassword.value;
        const confirmPasswordVal = regConfirmPassword.value;

        // Validate First Name
        if (!firstNameVal) {
            toggleError(regFirstName, regFirstNameError, true, "First name is required.");
            isValid = false;
        }

        // Validate Last Name
        if (!lastNameVal) {
            toggleError(regLastName, regLastNameError, true, "Last name is required.");
            isValid = false;
        }

        // Validate Email
        if (!emailVal) {
            toggleError(regEmail, regEmailError, true, "Email address is required.");
            isValid = false;
        } else if (!validateEmail(emailVal)) {
            toggleError(regEmail, regEmailError, true, "Please enter a valid email address.");
            isValid = false;
        }

        // Validate Password
        if (!passwordVal) {
            toggleError(regPassword, regPasswordError, true, "Password is required.");
            isValid = false;
        } else if (passwordVal.length < 8) {
            toggleError(regPassword, regPasswordError, true, "Password must be at least 8 characters.");
            isValid = false;
        }

        // Validate Confirm Password
        if (!confirmPasswordVal) {
            toggleError(regConfirmPassword, regConfirmPasswordError, true, "Please confirm your password.");
            isValid = false;
        } else if (passwordVal !== confirmPasswordVal) {
            toggleError(regConfirmPassword, regConfirmPasswordError, true, "Passwords do not match.");
            isValid = false;
        }

        if (isValid) {
            console.log("Registration Form Submitted Successfully:", {
                first_name: firstNameVal,
                last_name: lastNameVal,
                email: emailVal
            });
            showAlert("Registration complete! Switching to log in... (Simulation)");
            
            // Clear inputs
            regFirstName.value = '';
            regLastName.value = '';
            regEmail.value = '';
            regPassword.value = '';
            regConfirmPassword.value = '';

            // Automatically switch back to login screen after 2 seconds
            setTimeout(showLoginForm, 2000);
        }
    });
});
