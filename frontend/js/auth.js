// Authentication utilities
const auth = {
    isLoggedIn() {
        return !!localStorage.getItem('authToken');
    },
    
    getCurrentUser() {
        const userStr = localStorage.getItem('currentUser');
        return userStr ? JSON.parse(userStr) : null;
    },
    
    getUserType() {
        const user = this.getCurrentUser();
        return user?.userType || null;
    },
    
    isAdmin() {
        return this.getUserType() === 'Admin';
    },
    
    isCustomer() {
        return this.getUserType() === 'Customer';
    },
    
    setUser(token, user) {
        localStorage.setItem('authToken', token);
        localStorage.setItem('currentUser', JSON.stringify(user));
    },
    
    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    },
    
    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    },
    
    requireAdmin() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }
        if (!this.isAdmin()) {
            window.location.href = 'index.html';
            showAlert('Access denied. Admin privileges required.', 'danger');
            return false;
        }
        return true;
    },
    
    requireCustomer() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }
        if (!this.isCustomer()) {
            window.location.href = 'index.html';
            showAlert('Access denied. Customer account required.', 'danger');
            return false;
        }
        return true;
    }
};

