// Shopping Cart Page

let cartItems = [];

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.requireCustomer()) return;
    loadCart();
});

async function loadCart() {
    const container = document.getElementById('cart-container');
    
    try {
        const cart = await api.getCart();
        
        if (!cart || !cart.items || cart.items.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    <h4>Your cart is empty</h4>
                    <p><a href="index.html">Continue shopping</a></p>
                </div>
            `;
            return;
        }
        
        cartItems = cart.items;
        const total = calculateCartTotal(cartItems);
        
        container.innerHTML = `
            <div class="row">
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="card-title">Cart Items</h5>
                            <div id="cart-items-list">
                                ${cartItems.map(item => createCartItemRow(item)).join('')}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="card-title">Order Summary</h5>
                            <div class="d-flex justify-content-between mb-3">
                                <span>Subtotal:</span>
                                <span>${formatCurrency(total)}</span>
                            </div>
                            <hr>
                            <div class="d-flex justify-content-between mb-3">
                                <strong>Total:</strong>
                                <strong>${formatCurrency(total)}</strong>
                            </div>
                            <a href="checkout.html" class="btn btn-primary w-100">
                                <i class="bi bi-credit-card"></i> Proceed to Checkout
                            </a>
                            <button class="btn btn-outline-danger w-100 mt-2" onclick="clearCart()">
                                <i class="bi bi-trash"></i> Clear Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <h4>Error loading cart</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function createCartItemRow(item) {
    const product = item.product;
    const itemTotal = product.price * item.quantity;
    
    return `
        <div class="d-flex align-items-center mb-3 pb-3 border-bottom" data-item-id="${item.itemId}">
            <div class="flex-grow-1">
                <h6>${escapeHtml(product.name)}</h6>
                <p class="text-muted mb-0">${formatCurrency(product.price)} each</p>
            </div>
            <div class="me-3">
                <label class="form-label small">Quantity</label>
                <input type="number" class="form-control form-control-sm" 
                       value="${item.quantity}" min="1" max="${product.stockQty}"
                       onchange="updateQuantity(${item.itemId}, this.value)">
            </div>
            <div class="me-3 text-end" style="min-width: 100px;">
                <strong>${formatCurrency(itemTotal)}</strong>
            </div>
            <button class="btn btn-outline-danger btn-sm" onclick="removeItem(${item.itemId})">
                <i class="bi bi-trash"></i>
            </button>
        </div>
    `;
}

async function updateQuantity(itemId, quantity) {
    const quantityNum = parseInt(quantity);
    
    if (quantityNum < 1) {
        showAlert('Quantity must be at least 1', 'warning');
        loadCart();
        return;
    }
    
    try {
        await api.updateCartItem(itemId, quantityNum);
        showAlert('Cart updated', 'success');
        loadCart();
    } catch (error) {
        showAlert(error.message || 'Failed to update cart', 'danger');
        loadCart();
    }
}

async function removeItem(itemId) {
    if (!confirm('Remove this item from cart?')) return;
    
    try {
        await api.removeFromCart(itemId);
        showAlert('Item removed from cart', 'success');
        loadCart();
    } catch (error) {
        showAlert(error.message || 'Failed to remove item', 'danger');
    }
}

async function clearCart() {
    if (!confirm('Clear all items from cart?')) return;
    
    try {
        await api.clearCart();
        showAlert('Cart cleared', 'success');
        loadCart();
    } catch (error) {
        showAlert(error.message || 'Failed to clear cart', 'danger');
    }
}
