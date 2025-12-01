// Login Page

document.addEventListener('DOMContentLoaded', () => {
    // Redirect if already logged in
    if (auth.isLoggedIn()) {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('login-form').addEventListener('submit', handleLogin);
});

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await api.login(email, password);
        
        if (response.token && response.user) {
            auth.setUser(response.token, response.user);
            
            // Redirect based on user type
            if (response.user.userType === 'Admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }
        } else {
            showAlert('Invalid login credentials', 'danger');
        }
    } catch (error) {
        showAlert(error.message || 'Login failed. Please try again.', 'danger');
    }
}
