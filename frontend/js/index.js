// Home Page - Product Browsing

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadProducts();
    setupSearch();
    updateCartBadge();
});

function checkAuth() {
    if (auth.isLoggedIn()) {
        const user = auth.getCurrentUser();
        document.getElementById('login-link').textContent = user.email || 'Account';
        document.getElementById('login-link').href = 'dashboard.html';
        document.getElementById('user-nav').style.display = 'block';
        document.getElementById('user-nav-2').style.display = 'block';
        document.getElementById('cart-nav').style.display = 'block';
        
        if (auth.isAdmin()) {
            document.getElementById('admin-nav').style.display = 'block';
        }
    }
}

async function loadProducts(searchParams = {}) {
    const container = document.getElementById('products-container');
    
    try {
        // Server-side search - send all search params to API
        const products = await api.getProducts(searchParams);
        
        // Filter out products with no stock (client-side filter for display)
        const availableProducts = products.filter(p => p.stockQty > 0);
        
        if (availableProducts.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    <h4>No books found</h4>
                    <p>Try adjusting your search criteria.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="book-grid">
                ${availableProducts.map(product => createProductCard(product)).join('')}
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <h4>Error loading books</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function createProductCard(product) {
    return `
        <a href="product-detail.html?id=${product.productId}" class="book-card">
            <div class="card h-100">
                <div class="card-img-top">
                    <i class="bi bi-book"></i>
                </div>
                <div class="card-body">
                    <h5 class="card-title">${escapeHtml(product.name)}</h5>
                    ${product.category ? `<p class="card-text text-muted">${escapeHtml(product.category)}</p>` : ''}
                    ${product.description ? `<p class="card-text small">${escapeHtml(product.description.substring(0, 100))}${product.description.length > 100 ? '...' : ''}</p>` : ''}
                </div>
                <div class="card-footer bg-white">
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="h5 mb-0 text-primary-custom">${formatCurrency(product.price)}</span>
                        ${product.stockQty > 0 
                            ? `<span class="badge bg-success">In Stock (${product.stockQty})</span>`
                            : `<span class="badge bg-danger">Out of Stock</span>`
                        }
                    </div>
                </div>
            </div>
        </a>
    `;
}

function setupSearch() {
    document.getElementById('search-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Server-side search with book-specific fields
        const searchParams = {};
        const title = document.getElementById('search-title').value.trim();
        const author = document.getElementById('search-author').value.trim();
        const isbn = document.getElementById('search-isbn').value.trim();
        const major = document.getElementById('search-major').value.trim();
        const course = document.getElementById('search-course').value.trim();
        
        if (title) searchParams.title = title;
        if (author) searchParams.author = author;
        if (isbn) searchParams.isbn = isbn;
        if (major) searchParams.major = major;
        if (course) searchParams.course = course;
        
        loadProducts(searchParams);
    });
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
