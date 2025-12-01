// Customer Dashboard

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.requireCustomer()) return;
    
    // Load data when tabs are switched
    document.getElementById('orders-tab').addEventListener('shown.bs.tab', loadOrders);
    document.getElementById('submissions-tab').addEventListener('shown.bs.tab', loadSubmissions);
    document.getElementById('profile-tab').addEventListener('shown.bs.tab', loadProfile);
    
    // Load initial tab
    loadOrders();
});

async function loadOrders() {
    const container = document.getElementById('orders-container');
    
    try {
        const orders = await api.getOrders();
        
        if (orders.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    <h4>No orders yet</h4>
                    <p><a href="index.html">Start shopping</a></p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Total</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map(order => `
                            <tr>
                                <td>#${order.orderId}</td>
                                <td>${formatDateOnly(order.orderDate)}</td>
                                <td>${getStatusBadge(order.status)}</td>
                                <td>${formatCurrency(order.totalAmount)}</td>
                                <td>
                                    <a href="order-detail.html?id=${order.orderId}" class="btn btn-sm btn-outline-primary">
                                        <i class="bi bi-eye"></i> View
                                    </a>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <h4>Error loading orders</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

async function loadSubmissions() {
    const container = document.getElementById('submissions-container');
    
    try {
        const submissions = await api.getSubmissions();
        
        if (submissions.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    <h4>No submissions yet</h4>
                    <p><a href="sell-submission.html">Submit a book to sell</a></p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>Item Name</th>
                            <th>Asking Price</th>
                            <th>Status</th>
                            <th>Submitted</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${submissions.map(submission => `
                            <tr>
                                <td>${escapeHtml(submission.title || submission.itemName || 'N/A')}</td>
                                <td>${formatCurrency(submission.askingPrice || 0)}</td>
                                <td>${getStatusBadge(submission.status)}</td>
                                <td>${formatDateOnly(submission.createdAt)}</td>
                                <td>
                                    <button class="btn btn-sm btn-outline-primary" onclick="viewSubmission(${submission.submissionId})">
                                        <i class="bi bi-eye"></i> View
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <h4>Error loading submissions</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

async function loadProfile() {
    const container = document.getElementById('profile-container');
    const user = auth.getCurrentUser();
    
    try {
        const customer = await api.getCustomer(user.customerId);
        
        container.innerHTML = `
            <div class="card">
                <div class="card-body">
                    <h5 class="card-title">Profile Information</h5>
                    <form id="profile-form">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label for="profile-fname" class="form-label">First Name</label>
                                <input type="text" class="form-control" id="profile-fname" value="${escapeHtml(customer.fname)}" required>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label for="profile-lname" class="form-label">Last Name</label>
                                <input type="text" class="form-control" id="profile-lname" value="${escapeHtml(customer.lname)}" required>
                            </div>
                        </div>
                        <div class="mb-3">
                            <label for="profile-email" class="form-label">Email</label>
                            <input type="email" class="form-control" id="profile-email" value="${escapeHtml(customer.email)}" disabled>
                        </div>
                        <div class="mb-3">
                            <label for="profile-address" class="form-label">Address</label>
                            <input type="text" class="form-control" id="profile-address" value="${escapeHtml(customer.address)}" required>
                        </div>
                        <div class="mb-3">
                            <label for="profile-phone" class="form-label">Phone</label>
                            <input type="tel" class="form-control" id="profile-phone" value="${escapeHtml(customer.phone || '')}">
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Date of Birth</label>
                            <input type="date" class="form-control" value="${customer.dob ? customer.dob.split('T')[0] : ''}" disabled>
                        </div>
                        <button type="submit" class="btn btn-primary">
                            <i class="bi bi-save"></i> Save Changes
                        </button>
                    </form>
                </div>
            </div>
        `;
        
        document.getElementById('profile-form').addEventListener('submit', handleProfileUpdate);
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <h4>Error loading profile</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

async function handleProfileUpdate(e) {
    e.preventDefault();
    const user = auth.getCurrentUser();
    
    const updateData = {
        fname: document.getElementById('profile-fname').value.trim(),
        lname: document.getElementById('profile-lname').value.trim(),
        address: document.getElementById('profile-address').value.trim(),
        phone: document.getElementById('profile-phone').value.trim() || null
    };
    
    try {
        await api.updateCustomer(user.customerId, updateData);
        showAlert('Profile updated successfully!', 'success');
        loadProfile();
    } catch (error) {
        showAlert(error.message || 'Failed to update profile', 'danger');
    }
}

function viewSubmission(submissionId) {
    window.location.href = `submission-detail.html?id=${submissionId}`;
}
