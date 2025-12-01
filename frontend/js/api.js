// API Configuration and Utilities
const API_BASE_URL = 'http://localhost:5236/api';

// API Helper Functions
const api = {
    // Generic fetch wrapper
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const token = localStorage.getItem('authToken');
        
        const defaultHeaders = {
            'Content-Type': 'application/json',
        };
        
        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        };
        
        try {
            const response = await fetch(url, config);
            
            // Handle empty responses
            if (response.status === 204 || response.status === 201) {
                return null;
            }
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // GET request
    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    // POST request
    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },
    
    // PUT request
    async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },
    
    // DELETE request
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },
    
    // Auth endpoints
    async login(email, password) {
        return this.post('/Auth/login', { email, password });
    },
    
    async register(customerData) {
        return this.post('/Auth/register', customerData);
    },
    
    // Customer endpoints
    async getCustomer(id) {
        return this.get(`/Customers/${id}`);
    },
    
    async updateCustomer(id, data) {
        return this.put(`/Customers/${id}`, data);
    },
    
    // Product endpoints (Books)
    async getProducts(searchParams = {}) {
        // Support book-specific search: title, author, isbn, major, course
        const queryString = new URLSearchParams(searchParams).toString();
        const endpoint = queryString ? `/Products?${queryString}` : '/Products';
        return this.get(endpoint);
    },
    
    async getProduct(id) {
        return this.get(`/Products/${id}`);
    },
    
    // Admin product management
    async createProduct(data) {
        return this.post('/Products', data);
    },
    
    async updateProduct(id, data) {
        return this.put(`/Products/${id}`, data);
    },
    
    async deleteProduct(id) {
        return this.delete(`/Products/${id}`);
    },
    
    // Shopping Cart endpoints
    async getCart() {
        return this.get('/ShoppingCart');
    },
    
    async addToCart(productId, quantity) {
        return this.post('/ShoppingCart/items', { productId, quantity });
    },
    
    async updateCartItem(itemId, quantity) {
        return this.put(`/ShoppingCart/items/${itemId}`, { quantity });
    },
    
    async removeFromCart(itemId) {
        return this.delete(`/ShoppingCart/items/${itemId}`);
    },
    
    async clearCart() {
        return this.delete('/ShoppingCart');
    },
    
    // Order endpoints
    async getOrders() {
        return this.get('/Orders');
    },
    
    async getOrder(id) {
        return this.get(`/Orders/${id}`);
    },
    
    async createOrder(orderData) {
        return this.post('/Orders', orderData);
    },
    
    // Sell Submission endpoints
    async createSubmission(data) {
        return this.post('/SellSubmission', data);
    },
    
    async getSubmissions() {
        return this.get('/SellSubmission');
    },
    
    async getSubmission(id) {
        return this.get(`/SellSubmission/${id}`);
    },
    
    // Admin endpoints
    async getAdminSubmissions(status = null) {
        const endpoint = status ? `/SellSubmission?status=${status}` : '/SellSubmission';
        return this.get(endpoint);
    },
    
    async updateSubmissionStatus(submissionId, status, notes) {
        return this.put(`/SellSubmission/${submissionId}/status`, { status, notes });
    },
    
    async getSubmissionAudit(submissionId) {
        return this.get(`/SubmissionAudit?submissionId=${submissionId}`);
    },
    
    async getAllOrders(status = null) {
        const endpoint = status ? `/Orders?status=${status}` : '/Orders';
        return this.get(endpoint);
    },
    
    async updateOrderStatus(orderId, status) {
        return this.put(`/Orders/${orderId}/status`, { status });
    },
    
    // User Management endpoints (Admin)
    async getAllCustomers() {
        return this.get('/Customers');
    },
    
    async getAllAdmins() {
        return this.get('/Admins');
    },
};
