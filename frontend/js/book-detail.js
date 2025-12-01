// Book Detail Page

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadBookDetail();
});

function checkAuth() {
    if (auth.isLoggedIn()) {
        const user = auth.getCurrentUser();
        document.getElementById('login-link').textContent = user.email;
        document.getElementById('login-link').href = 'dashboard.html';
        document.getElementById('user-nav').style.display = 'block';
        document.getElementById('cart-nav').style.display = 'block';
    }
}

async function loadBookDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get('id');
    
    if (!bookId) {
        document.getElementById('book-detail-container').innerHTML = `
            <div class="alert alert-danger">Book ID not provided.</div>
        `;
        return;
    }
    
    const container = document.getElementById('book-detail-container');
    
    try {
        const book = await api.getBook(bookId);
        
        container.innerHTML = `
            <div class="row">
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-img-top" style="height: 400px;">
                            <i class="bi bi-book" style="font-size: 8rem;"></i>
                        </div>
                    </div>
                </div>
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-body">
                            <h1 class="card-title">${escapeHtml(book.title)}</h1>
                            <p class="text-muted h5">by ${escapeHtml(book.author)}</p>
                            <hr>
                            
                            <div class="mb-3">
                                <h3 class="text-primary-custom">${formatCurrency(book.sellingPrice)}</h3>
                                ${book.stockQuantity > 0 
                                    ? `<span class="badge bg-success">In Stock (${book.stockQuantity} available)</span>`
                                    : `<span class="badge bg-danger">Out of Stock</span>`
                                }
                            </div>
                            
                            <dl class="row">
                                <dt class="col-sm-3">ISBN:</dt>
                                <dd class="col-sm-9">${book.isbn}</dd>
                                
                                <dt class="col-sm-3">Edition:</dt>
                                <dd class="col-sm-9">${book.edition}</dd>
                                
                                <dt class="col-sm-3">Condition:</dt>
                                <dd class="col-sm-9">
                                    <span class="badge bg-secondary">${book.condition}</span>
                                </dd>
                                
                                ${book.course ? `
                                    <dt class="col-sm-3">Course:</dt>
                                    <dd class="col-sm-9">${escapeHtml(book.course)}</dd>
                                ` : ''}
                                
                                ${book.major ? `
                                    <dt class="col-sm-3">Major:</dt>
                                    <dd class="col-sm-9">${escapeHtml(book.major)}</dd>
                                ` : ''}
                            </dl>
                            
                            ${book.stockQuantity > 0 && auth.isLoggedIn() ? `
                                <div class="mt-4">
                                    <div class="input-group mb-3" style="max-width: 200px;">
                                        <button class="btn btn-outline-secondary" type="button" onclick="changeQuantity(-1)">-</button>
                                        <input type="number" class="form-control text-center" id="quantity" value="1" min="1" max="${book.stockQuantity}">
                                        <button class="btn btn-outline-secondary" type="button" onclick="changeQuantity(1)">+</button>
                                    </div>
                                    <button class="btn btn-primary btn-lg" onclick="addToCart(${book.bookId})">
                                        <i class="bi bi-cart-plus"></i> Add to Cart
                                    </button>
                                </div>
                            ` : book.stockQuantity === 0 ? `
                                <div class="alert alert-warning mt-4">
                                    This book is currently out of stock.
                                </div>
                            ` : `
                                <div class="alert alert-info mt-4">
                                    Please <a href="login.html">login</a> to add items to your cart.
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <h4>Error loading book</h4>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function changeQuantity(delta) {
    const input = document.getElementById('quantity');
    const current = parseInt(input.value) || 1;
    const max = parseInt(input.max);
    const newValue = Math.max(1, Math.min(max, current + delta));
    input.value = newValue;
}

async function addToCart(bookId) {
    if (!auth.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    const quantity = parseInt(document.getElementById('quantity').value) || 1;
    
    try {
        await api.addToCart(bookId, quantity);
        showAlert('Book added to cart!', 'success');
    } catch (error) {
        showAlert(error.message || 'Failed to add to cart', 'danger');
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

