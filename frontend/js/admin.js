// Admin Panel

const admin = {
    async init() {
        if (!auth.requireAdmin()) return;
        
        // Load initial data
        this.loadProducts();
        
        // Setup tab switching
        document.getElementById('products-tab').addEventListener('shown.bs.tab', () => this.loadProducts());
        document.getElementById('submissions-tab').addEventListener('shown.bs.tab', () => this.loadSubmissions());
        document.getElementById('orders-tab').addEventListener('shown.bs.tab', () => this.loadOrders());
        document.getElementById('users-tab').addEventListener('shown.bs.tab', () => this.loadUsers());
    },
    
    async loadProducts() {
        const container = document.getElementById('products-container');
        
        try {
            const products = await api.getProducts();
            
            if (products.length === 0) {
                container.innerHTML = `
                    <div class="alert alert-info">
                        <h4>No products found</h4>
                        <p>Click "Add Product" to create your first product.</p>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = `
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${products.map(product => `
                                <tr>
                                    <td>${product.productId}</td>
                                    <td>${escapeHtml(product.name)}</td>
                                    <td>${escapeHtml(product.category || 'N/A')}</td>
                                    <td>${formatCurrency(product.price)}</td>
                                    <td>
                                        ${product.stockQty > 0 
                                            ? `<span class="badge bg-success">${product.stockQty}</span>`
                                            : `<span class="badge bg-danger">0</span>`
                                        }
                                    </td>
                                    <td>
                                        <button class="btn btn-sm btn-outline-primary" onclick="admin.editProduct(${product.productId})">
                                            <i class="bi bi-pencil"></i> Edit
                                        </button>
                                        <button class="btn btn-sm btn-outline-danger" onclick="admin.deleteProduct(${product.productId})">
                                            <i class="bi bi-trash"></i> Delete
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
                    <h4>Error loading products</h4>
                    <p>${error.message}</p>
                </div>
            `;
        }
    },
    
    showAddProductModal() {
        document.getElementById('productModalTitle').textContent = 'Add Product';
        document.getElementById('product-form').reset();
        document.getElementById('product-id').value = '';
        // Reset condition dropdown
        document.getElementById('product-condition').value = '';
    },
    
    async editProduct(productId) {
        try {
            const product = await api.getProduct(productId);
            
            document.getElementById('productModalTitle').textContent = 'Edit Product';
            document.getElementById('product-id').value = product.productId;
            document.getElementById('product-name').value = product.name || product.title || '';
            document.getElementById('product-author').value = product.author || '';
            document.getElementById('product-isbn').value = product.isbn || '';
            document.getElementById('product-edition').value = product.edition || '';
            document.getElementById('product-condition').value = product.condition || '';
            document.getElementById('product-course').value = product.course || '';
            document.getElementById('product-major').value = product.major || '';
            document.getElementById('product-description').value = product.description || '';
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-stock').value = product.stockQty;
            
            const modal = new bootstrap.Modal(document.getElementById('productModal'));
            modal.show();
        } catch (error) {
            showAlert('Error loading product: ' + error.message, 'danger');
        }
    },
    
    async saveProduct() {
        const productId = document.getElementById('product-id').value;
        const productData = {
            name: document.getElementById('product-name').value.trim(),
            title: document.getElementById('product-name').value.trim(), // Alias for compatibility
            author: document.getElementById('product-author').value.trim(),
            isbn: document.getElementById('product-isbn').value.trim(),
            edition: document.getElementById('product-edition').value.trim(),
            condition: document.getElementById('product-condition').value,
            course: document.getElementById('product-course').value.trim() || null,
            major: document.getElementById('product-major').value.trim() || null,
            description: document.getElementById('product-description').value.trim() || null,
            price: parseFloat(document.getElementById('product-price').value),
            stockQty: parseInt(document.getElementById('product-stock').value)
        };
        
        try {
            if (productId) {
                await api.updateProduct(productId, productData);
                showAlert('Product updated successfully!', 'success');
            } else {
                await api.createProduct(productData);
                showAlert('Product created successfully!', 'success');
            }
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
            modal.hide();
            
            this.loadProducts();
        } catch (error) {
            showAlert('Error saving product: ' + error.message, 'danger');
        }
    },
    
    async deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        
        try {
            await api.deleteProduct(productId);
            showAlert('Product deleted successfully!', 'success');
            this.loadProducts();
        } catch (error) {
            showAlert('Error deleting product: ' + error.message, 'danger');
        }
    },
    
    async loadSubmissions() {
        const container = document.getElementById('submissions-container');
        const status = document.getElementById('submission-filter').value;
        
        try {
            const submissions = await api.getAdminSubmissions(status);
            
            if (submissions.length === 0) {
                container.innerHTML = `
                    <div class="alert alert-info">
                        <h4>No submissions found</h4>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = `
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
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
                                    <td>${submission.submissionId}</td>
                                    <td>${escapeHtml(submission.title || submission.itemName || 'N/A')}</td>
                                    <td>${formatCurrency(submission.askingPrice || 0)}</td>
                                    <td>${getStatusBadge(submission.status)}</td>
                                    <td>${formatDateOnly(submission.createdAt)}</td>
                                    <td>
                                        <button class="btn btn-sm btn-outline-primary" onclick="admin.reviewSubmission(${submission.submissionId})">
                                            <i class="bi bi-eye"></i> Review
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
    },
    
    async reviewSubmission(submissionId) {
        try {
            const submission = await api.getSubmission(submissionId);
            const auditHistory = await api.getSubmissionAudit(submissionId);
            
            // Display submission details with all book fields
            document.getElementById('submission-details').innerHTML = `
                <div class="mb-3">
                    <h6>Submission Details</h6>
                    <table class="table table-sm">
                        <tr><th width="40%">Title:</th><td>${escapeHtml(submission.title || submission.itemName || 'N/A')}</td></tr>
                        <tr><th>Author:</th><td>${escapeHtml(submission.author || 'N/A')}</td></tr>
                        <tr><th>ISBN:</th><td>${escapeHtml(submission.isbn || 'N/A')}</td></tr>
                        <tr><th>Edition:</th><td>${escapeHtml(submission.edition || 'N/A')}</td></tr>
                        <tr><th>Condition:</th><td>${escapeHtml(submission.condition ? submission.condition.charAt(0).toUpperCase() + submission.condition.slice(1) : 'N/A')}</td></tr>
                        ${submission.course ? `<tr><th>Course:</th><td>${escapeHtml(submission.course)}</td></tr>` : ''}
                        ${submission.major ? `<tr><th>Major:</th><td>${escapeHtml(submission.major)}</td></tr>` : ''}
                        <tr><th>Asking Price:</th><td>${formatCurrency(submission.askingPrice || 0)}</td></tr>
                        <tr><th>Status:</th><td>${getStatusBadge(submission.status)}</td></tr>
                        <tr><th>Submitted:</th><td>${formatDate(submission.createdAt)}</td></tr>
                    </table>
                </div>
            `;
            
            // Display audit history
            if (auditHistory && auditHistory.length > 0) {
                document.getElementById('audit-history').innerHTML = `
                    <div class="table-responsive">
                        <table class="table table-sm">
                            <thead>
                                <tr>
                                    <th>Action</th>
                                    <th>Admin</th>
                                    <th>Notes</th>
                                    <th>Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${auditHistory.map(audit => `
                                    <tr>
                                        <td>${getStatusBadge(audit.actionType)}</td>
                                        <td>${audit.adminId}</td>
                                        <td>${escapeHtml(audit.actionNotes || 'N/A')}</td>
                                        <td>${formatDate(audit.actionTime)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            } else {
                document.getElementById('audit-history').innerHTML = '<p class="text-muted">No audit history</p>';
            }
            
            document.getElementById('review-submission-id').value = submissionId;
            document.getElementById('review-status').value = '';
            document.getElementById('review-notes').value = '';
            
            const modal = new bootstrap.Modal(document.getElementById('submissionModal'));
            modal.show();
        } catch (error) {
            showAlert('Error loading submission: ' + error.message, 'danger');
        }
    },
    
    async submitReview() {
        const submissionId = document.getElementById('review-submission-id').value;
        const status = document.getElementById('review-status').value;
        const notes = document.getElementById('review-notes').value.trim();
        
        if (!status) {
            showAlert('Please select an action', 'warning');
            return;
        }
        
        try {
            await api.updateSubmissionStatus(submissionId, status, notes);
            showAlert('Submission reviewed successfully!', 'success');
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('submissionModal'));
            modal.hide();
            
            this.loadSubmissions();
        } catch (error) {
            showAlert('Error submitting review: ' + error.message, 'danger');
        }
    },
    
    async loadOrders() {
        const container = document.getElementById('orders-container');
        const status = document.getElementById('order-filter').value;
        
        try {
            const orders = await api.getAllOrders(status);
            
            if (orders.length === 0) {
                container.innerHTML = `
                    <div class="alert alert-info">
                        <h4>No orders found</h4>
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
                                <th>Customer</th>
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
                                    <td>Customer #${order.customerId}</td>
                                    <td>${formatDateOnly(order.orderDate)}</td>
                                    <td>
                                        <select class="form-select form-select-sm" onchange="admin.updateOrderStatus(${order.orderId}, this.value)">
                                            <option value="new" ${order.status === 'new' ? 'selected' : ''}>New</option>
                                            <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                                            <option value="shipped" ${order.status === 'shipped' || order.status === 'fulfilled' ? 'selected' : ''}>Shipped/Fulfilled</option>
                                            <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                                        </select>
                                    </td>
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
    },
    
    async updateOrderStatus(orderId, status) {
        try {
            await api.updateOrderStatus(orderId, status);
            showAlert('Order status updated!', 'success');
            this.loadOrders();
        } catch (error) {
            showAlert('Error updating order status: ' + error.message, 'danger');
            this.loadOrders();
        }
    },
    
    async loadUsers() {
        const container = document.getElementById('users-container');
        
        try {
            const [customers, admins] = await Promise.all([
                api.getAllCustomers(),
                api.getAllAdmins()
            ]);
            
            container.innerHTML = `
                <h4 class="mb-3">Customers</h4>
                <div class="table-responsive mb-4">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Address</th>
                                <th>Phone</th>
                                <th>Date Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${customers.length > 0 ? customers.map(customer => `
                                <tr>
                                    <td>${customer.customerId}</td>
                                    <td>${escapeHtml(customer.fname)} ${escapeHtml(customer.lname)}</td>
                                    <td>${escapeHtml(customer.email)}</td>
                                    <td>${escapeHtml(customer.address)}</td>
                                    <td>${escapeHtml(customer.phone || 'N/A')}</td>
                                    <td>${formatDateOnly(customer.createdAt)}</td>
                                </tr>
                            `).join('') : '<tr><td colspan="6" class="text-center">No customers found</td></tr>'}
                        </tbody>
                    </table>
                </div>
                
                <h4 class="mb-3">Admins</h4>
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Date Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${admins.length > 0 ? admins.map(admin => `
                                <tr>
                                    <td>${admin.adminId}</td>
                                    <td>${escapeHtml(admin.fname)} ${escapeHtml(admin.lname)}</td>
                                    <td>${escapeHtml(admin.email)}</td>
                                    <td>${formatDateOnly(admin.createdAt)}</td>
                                </tr>
                            `).join('') : '<tr><td colspan="4" class="text-center">No admins found</td></tr>'}
                        </tbody>
                    </table>
                </div>
            `;
        } catch (error) {
            container.innerHTML = `
                <div class="alert alert-danger">
                    <h4>Error loading users</h4>
                    <p>${error.message}</p>
                </div>
            `;
        }
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    admin.init();
    
    // Setup tab switching for users
    document.getElementById('users-tab').addEventListener('shown.bs.tab', () => admin.loadUsers());
});
