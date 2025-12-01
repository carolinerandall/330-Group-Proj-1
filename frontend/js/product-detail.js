// Product Detail Page

let currentProduct = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadProduct();
});

function checkAuth() {
    if (auth.isLoggedIn()) {
        const user = auth.getCurrentUser();
        if (auth.isCustomer()) {
            document.getElementById('cart-nav').style.display = 'block';
            updateCartBadge();
        }
    }
}

async function loadProduct() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        showAlert('Product ID is required', 'danger');
        return;
    }
    
    const container = document.getElementById('product-detail-container');
    
    try {
        currentProduct = await api.getProduct(productId);
        
        container.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-img-top" style="height: 400px;">
                            <i class="bi bi-book" style="font-size: 10rem;"></i>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <h1>${escapeHtml(currentProduct.name || currentProduct.title || 'Book')}</h1>
                    <hr>
                    <h2 class="text-primary-custom mb-4">${formatCurrency(currentProduct.price)}</h2>
                    
                    <div class="card mb-4">
                        <div class="card-body">
                            <h5 class="card-title">Book Details</h5>
                            <table class="table table-borderless mb-0">
                                <tr>
                                    <th width="40%">Title:</th>
                                    <td>${escapeHtml(currentProduct.name || currentProduct.title || 'N/A')}</td>
                                </tr>
                                <tr>
                                    <th>Author:</th>
                                    <td>${escapeHtml(currentProduct.author || 'N/A')}</td>
                                </tr>
                                <tr>
                                    <th>ISBN:</th>
                                    <td>${escapeHtml(currentProduct.isbn || 'N/A')}</td>
                                </tr>
                                <tr>
                                    <th>Edition:</th>
                                    <td>${escapeHtml(currentProduct.edition || 'N/A')}</td>
                                </tr>
                                <tr>
                                    <th>Condition:</th>
                                    <td>${escapeHtml(currentProduct.condition ? currentProduct.condition.charAt(0).toUpperCase() + currentProduct.condition.slice(1) : 'N/A')}</td>
                                </tr>
                                <tr>
                                    <th>Price:</th>
                                    <td><strong>${formatCurrency(currentProduct.price)}</strong></td>
                                </tr>
                                ${currentProduct.course ? `
                                <tr>
                                    <th>Course:</th>
                                    <td>${escapeHtml(currentProduct.course)}</td>
                                </tr>
                                ` : ''}
                                ${currentProduct.major ? `
                                <tr>
                                    <th>Major:</th>
                                    <td>${escapeHtml(currentProduct.major)}</td>
                                </tr>
                                ` : ''}
                            </table>
                        </div>
                    </div>
                    
                    <div class="mb-4">
                        <p><strong>Stock:</strong> 
                            ${currentProduct.stockQty > 0 
                                ? `<span class="badge bg-success">${currentProduct.stockQty} available</span>`
                                : `<span class="badge bg-danger">Out of Stock</span>`
                            }
                        </p>
                    </div>
                    
                    ${auth.isLoggedIn() && auth.isCustomer() && currentProduct.stockQty > 0 ? `
                        <div class="mb-3">
                            <label for="quantity" class="form-label">Quantity</label>
                            <input type="number" class="form-control" id="quantity" value="1" min="1" max="${currentProduct.stockQty}" style="width: 100px;">
                        </div>
                        <button class="btn btn-primary btn-lg" onclick="addToCart()">
                            <i class="bi bi-cart-plus"></i> Add to Cart
                        </button>
                    ` : ''}
                    
                    ${!auth.isLoggedIn() ? `
                        <div class="alert alert-info">
                            <a href="login.html">Login</a> to add items to your cart.
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <h4>Error loading product</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

async function addToCart() {
    if (!auth.isLoggedIn() || !auth.isCustomer()) {
        showAlert('Please login to add items to cart', 'warning');
        window.location.href = 'login.html';
        return;
    }
    
    const quantity = parseInt(document.getElementById('quantity').value) || 1;
    
    if (quantity > currentProduct.stockQty) {
        showAlert(`Only ${currentProduct.stockQty} items available`, 'danger');
        return;
    }
    
    try {
        await api.addToCart(currentProduct.productId, quantity);
        showAlert('Item added to cart!', 'success');
        
        // Update cart badge
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    } catch (error) {
        showAlert(error.message || 'Failed to add item to cart', 'danger');
    }
}

async function updateCartBadge() {
    if (!auth.isLoggedIn() || !auth.isCustomer()) return;
    
    try {
        const cart = await api.getCart();
        const badge = document.getElementById('cart-badge');
        if (badge && cart && cart.items && cart.items.length > 0) {
            const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
            badge.textContent = totalItems;
            badge.classList.remove('d-none');
        } else if (badge) {
            badge.classList.add('d-none');
        }
    } catch (error) {
        console.error('Error updating cart badge:', error);
    }
}

