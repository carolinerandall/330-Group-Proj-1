// Helper utility functions

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format date only (no time)
function formatDateOnly(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show alert message
function showAlert(message, type = 'info', containerId = 'alert-container') {
    const container = document.getElementById(containerId);
    if (!container) {
        // Create container if it doesn't exist
        const newContainer = document.createElement('div');
        newContainer.id = containerId;
        newContainer.className = 'position-fixed top-0 end-0 p-3';
        newContainer.style.zIndex = '1050';
        document.body.appendChild(newContainer);
        return showAlert(message, type, containerId);
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${escapeHtml(message)}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    container.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Get status badge HTML
function getStatusBadge(status) {
    const statusMap = {
        // Order statuses
        'new': { class: 'info', icon: 'clock' },
        'processing': { class: 'warning', icon: 'gear' },
        'shipped': { class: 'primary', icon: 'truck' },
        'fulfilled': { class: 'success', icon: 'check-circle-fill' },
        'cancelled': { class: 'danger', icon: 'x-circle' },
        // Legacy statuses (for compatibility)
        'pending': { class: 'warning', icon: 'clock' },
        'paid': { class: 'info', icon: 'check-circle' },
        'delivered': { class: 'success', icon: 'check-circle-fill' },
        // Submission statuses
        'approved': { class: 'success', icon: 'check-circle-fill' },
        'rejected': { class: 'danger', icon: 'x-circle' }
    };
    
    const statusLower = status?.toLowerCase();
    const statusInfo = statusMap[statusLower] || { class: 'secondary', icon: 'question-circle' };
    
    // Format status display name
    let displayName = status;
    if (statusLower === 'shipped') displayName = 'Shipped/Fulfilled';
    else if (statusLower === 'fulfilled') displayName = 'Shipped/Fulfilled';
    else displayName = status.charAt(0).toUpperCase() + status.slice(1);
    
    return `<span class="badge bg-${statusInfo.class}">
        <i class="bi bi-${statusInfo.icon}"></i> ${displayName}
    </span>`;
}

// Validate email
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate phone
function isValidPhone(phone) {
    const re = /^[\d\s\-\(\)]+$/;
    return re.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

// Calculate cart total
function calculateCartTotal(cartItems) {
    if (!cartItems || cartItems.length === 0) return 0;
    return cartItems.reduce((total, item) => {
        return total + (item.product.price * item.quantity);
    }, 0);
}

// Format order status for display
function formatOrderStatus(status) {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

