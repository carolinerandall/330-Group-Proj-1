// Sign Up Page

document.addEventListener('DOMContentLoaded', () => {
    // Redirect if already logged in
    if (auth.isLoggedIn()) {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('signup-form').addEventListener('submit', handleSignup);
});

async function handleSignup(e) {
    e.preventDefault();
    
    const customerData = {
        fname: document.getElementById('fname').value.trim(),
        lname: document.getElementById('lname').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
        address: document.getElementById('address').value.trim(),
        phone: document.getElementById('phone').value.trim() || null,
        dob: document.getElementById('dob').value
    };
    
    // Validation
    if (!isValidEmail(customerData.email)) {
        showAlert('Please enter a valid email address', 'danger');
        return;
    }
    
    if (customerData.phone && !isValidPhone(customerData.phone)) {
        showAlert('Please enter a valid phone number', 'danger');
        return;
    }
    
    try {
        const response = await api.register(customerData);
        
        if (response.token && response.user) {
            auth.setUser(response.token, response.user);
            showAlert('Account created successfully!', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            showAlert('Registration failed. Please try again.', 'danger');
        }
    } catch (error) {
        showAlert(error.message || 'Registration failed. Please try again.', 'danger');
    }
}
