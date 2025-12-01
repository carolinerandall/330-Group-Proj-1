// Checkout Page

let cartItems = [];

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.requireCustomer()) return;
    loadCheckoutData();
    
    document.getElementById('place-order-btn').addEventListener('click', placeOrder);
});

async function loadCheckoutData() {
    try {
        const cart = await api.getCart();
        
        if (!cart || !cart.items || cart.items.length === 0) {
            showAlert('Your cart is empty', 'warning');
            setTimeout(() => {
                window.location.href = 'cart.html';
            }, 1500);
            return;
        }
        
        cartItems = cart.items;
        const total = calculateCartTotal(cartItems);
        
        // Render order summary
        document.getElementById('order-summary').innerHTML = `
            ${cartItems.map(item => `
                <div class="d-flex justify-content-between mb-2">
                    <div>
                        <strong>${escapeHtml(item.product.name)}</strong>
                        <br>
                        <small class="text-muted">${item.quantity} x ${formatCurrency(item.product.price)}</small>
                    </div>
                    <strong>${formatCurrency(item.product.price * item.quantity)}</strong>
                </div>
            `).join('')}
        `;
        
        document.getElementById('subtotal').textContent = formatCurrency(total);
        document.getElementById('total').textContent = formatCurrency(total);
    } catch (error) {
        showAlert('Error loading checkout data: ' + error.message, 'danger');
    }
}

async function placeOrder() {
    const btn = document.getElementById('place-order-btn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Processing...';
    
    try {
        const orderData = {
            items: cartItems.map(item => ({
                productId: item.product.productId,
                quantity: item.quantity,
                priceEach: item.product.price
            }))
        };
        
        const order = await api.createOrder(orderData);
        
        showAlert('Order placed successfully!', 'success');
        
        setTimeout(() => {
            window.location.href = `order-detail.html?id=${order.orderId}`;
        }, 1500);
    } catch (error) {
        showAlert(error.message || 'Failed to place order', 'danger');
        btn.disabled = false;
        btn.innerHTML = '<i class="bi bi-credit-card"></i> Place Order';
    }
}
