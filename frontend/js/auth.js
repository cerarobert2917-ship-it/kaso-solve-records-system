document.addEventListener('DOMContentLoaded', () => {
    // Check URL parameters for errors
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');
    const errorDiv = document.getElementById('error-message');

    if (error && errorDiv) {
        let errorMsg = '';
        switch(error) {
            case 'empty_fields':
                errorMsg = 'Please fill in all fields.';
                break;
            case 'invalid_credentials':
                errorMsg = 'Invalid username or password.';
                break;
            case 'password_mismatch':
                errorMsg = 'Passwords do not match.';
                break;
            case 'user_exists':
                errorMsg = 'Username or email already exists.';
                break;
            case 'registration_failed':
                errorMsg = 'Registration failed. Please try again later.';
                break;
            default:
                errorMsg = 'An unknown error occurred.';
        }
        
        errorDiv.textContent = errorMsg;
        errorDiv.style.display = 'block';
    }

    // Client-side validation for signup
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm_password').value;

            if (password !== confirmPassword) {
                e.preventDefault();
                errorDiv.textContent = 'Passwords do not match.';
                errorDiv.style.display = 'block';
            } else if (password.length < 6) {
                e.preventDefault();
                errorDiv.textContent = 'Password must be at least 6 characters long.';
                errorDiv.style.display = 'block';
            }
        });
    }
});
