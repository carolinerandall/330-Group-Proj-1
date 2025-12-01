// Order History Page

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.requireCustomer()) return;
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
            <div class="row">
                ${orders.map(order => `
                    <div class="col-md-6 mb-4">
                        <div class="card">
                            <div class="card-header d-flex justify-content-between align-items-center">
                                <h5 class="mb-0">Order #${order.orderId}</h5>
                                ${getStatusBadge(order.status)}
                            </div>
                            <div class="card-body">
                                <p><strong>Date:</strong> ${formatDate(order.orderDate)}</p>
                                <p><strong>Total:</strong> ${formatCurrency(order.totalAmount)}</p>
                                <a href="order-detail.html?id=${order.orderId}" class="btn btn-primary btn-sm">
                                    <i class="bi bi-eye"></i> View Details
                                </a>
                            </div>
                        </div>
                    </div>
                `).join('')}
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
