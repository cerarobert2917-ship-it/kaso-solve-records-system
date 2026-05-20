document.addEventListener('DOMContentLoaded', function() {
    const avatarElement = document.getElementById('user-avatar');
    if (!avatarElement) return;

    // Verify user is logged in before loading profile
    fetch('../../backend/auth_check.php', { credentials: 'same-origin' })
        .then(response => {
            if (!response.ok) {
                window.location.href = 'login.html';
                throw new Error('Not authenticated');
            }
        })
        .catch(() => {
            window.location.href = 'login.html';
        });

    // Fetch current user data
    fetch('../../backend/api_user.php', {
        method: 'GET',
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success && data.user) {
            const user = data.user;
            
            if (user.profile_picture_url) {
                const img = new Image();
                img.onload = function() {
                    avatarElement.innerHTML = '';
                    avatarElement.appendChild(img.cloneNode());
                    avatarElement.className = 'avatar profile-avatar';
                    img.style.width = '100%';
                    img.style.height = '100%';
                    img.style.objectFit = 'cover';
                    img.style.borderRadius = '50%';
                };
                img.onerror = function() {
                    // Fallback to initials if image fails to load
                    showInitialsAvatar(user.name || 'U');
                };
                img.src = user.profile_picture_url;
            } else {
                showInitialsAvatar(user.name || 'U');
            }
        }
    })
    .catch(err => {
        console.error('Failed to load user profile:', err);
        showInitialsAvatar('U');
    });

    function showInitialsAvatar(name) {
        if (!name) {
            avatarElement.textContent = 'U';
            return;
        }
        const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        avatarElement.textContent = initials;
    }
});
