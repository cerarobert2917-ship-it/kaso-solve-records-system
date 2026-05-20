document.addEventListener('DOMContentLoaded', () => {
    // Verify user is logged in before loading page content
    fetch('../../backend/auth_check.php', { credentials: 'same-origin' })
        .then(response => {
            if (!response.ok) {
                window.location.href = 'login.html';
                return;
            }
        })
        .catch(() => {
            window.location.href = 'login.html';
        });

    const profileForm = document.getElementById('profileForm');
    const systemForm = document.getElementById('systemForm');
    const messageContainer = document.getElementById('messageContainer');
    const profilePictureInput = document.getElementById('profilePicture');
    const currentProfilePicture = document.getElementById('current-profile-picture');
    const uploadOverlay = document.getElementById('upload-overlay');

    // Load current user data
    fetch('../../backend/api_user.php', {
        method: 'GET',
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success && data.user) {
            const user = data.user;
            document.getElementById('profileName').value = user.name || '';
            document.getElementById('profileEmail').value = user.email || '';

            // Update profile picture preview
            if (user.profile_picture_url) {
                currentProfilePicture.src = '../' + user.profile_picture_url;
                currentProfilePicture.style.display = 'block';
                currentProfilePicture.classList.remove('default');
                currentProfilePicture.onerror = function() {
                    this.style.display = 'none';
                    showInitialsAvatar(user.name);
                };
            } else {
                showInitialsAvatar(user.name);
            }
        }
    })
    .catch(err => console.error('Failed to load user data:', err));

    // Helper function to show initials avatar
    function showInitialsAvatar(name) {
        if (!name) {
            currentProfilePicture.textContent = 'U';
            currentProfilePicture.classList.add('default');
            currentProfilePicture.style.display = 'block';
            return;
        }
        const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        currentProfilePicture.textContent = initials;
        currentProfilePicture.classList.add('default');
        currentProfilePicture.style.display = 'block';
    }

    // Password toggle functionality
    document.querySelectorAll('.toggle-password').forEach(toggle => {
        toggle.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    });

    // Profile picture click to trigger file input
    const profilePictureContainer = document.querySelector('.profile-picture-container');
    if (profilePictureContainer) {
        profilePictureContainer.addEventListener('click', () => {
            profilePictureInput.click();
        });

        // Handle file selection and preview
        profilePictureInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                // Validate file type
                const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
                if (!allowedTypes.includes(file.type)) {
                    showMessage('error', 'Invalid file type. Only JPG, PNG, GIF, and WebP are allowed.');
                    this.value = '';
                    return;
                }

                // Validate file size (2MB)
                if (file.size > 2 * 1024 * 1024) {
                    showMessage('error', 'File size too large. Maximum 2MB allowed.');
                    this.value = '';
                    return;
                }

                // Preview image
                const reader = new FileReader();
                reader.onload = function(e) {
                    currentProfilePicture.src = e.target.result;
                    currentProfilePicture.style.display = 'block';
                    currentProfilePicture.classList.remove('default');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Handle profile form submission
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = new FormData(this);

            fetch('../../backend/process_settings.php', {
                method: 'POST',
                body: formData,
                credentials: 'same-origin'
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showMessage('success', data.message || 'Profile updated successfully');
                    // Reset password fields for security
                    profileForm.querySelectorAll('input[type="password"]').forEach(input => input.value = '');
                    
                    // Update profile picture if returned
                    if (data.profile_picture) {
                        currentProfilePicture.src = '../' + data.profile_picture;
                        currentProfilePicture.style.display = 'block';
                        currentProfilePicture.classList.remove('default');
                    }
                    
                    // Refresh user data to ensure sync
                    setTimeout(loadUserData, 1000);
                } else {
                    showMessage('error', data.error || 'Failed to update profile');
                }
            })
            .catch(err => {
                showMessage('error', 'Network error');
                console.error('Error:', err);
            });
        });
    }

    // Handle system form submission
    if (systemForm) {
        systemForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = new FormData(this);

            fetch('../../backend/process_settings.php', {
                method: 'POST',
                body: formData,
                credentials: 'same-origin'
            })
            .then(response => response.json())
            .then(data => {
                showMessage(data.success ? 'success' : 'error', data.message || (data.error || 'Failed to update system settings'));
            })
            .catch(err => {
                showMessage('error', 'Network error');
                console.error('Error:', err);
            });
        });
    }

    // Helper function to show messages
    function showMessage(type, message) {
        // Remove any existing messages
        const existingMessage = messageContainer.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        messageDiv.textContent = message;

        messageContainer.appendChild(messageDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentElement) {
                messageDiv.remove();
            }
        }, 5000);
    }

    // Function to reload user data
    function loadUserData() {
        fetch('../../backend/api_user.php', {
            method: 'GET',
            credentials: 'same-origin'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success && data.user) {
                document.getElementById('profileName').value = data.user.name || '';
                document.getElementById('profileEmail').value = data.user.email || '';
            }
        });
    }
});