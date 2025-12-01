-- Simple migration: Add what's needed to work with existing schema

USE w080yl1w29zmijpw;

-- 1. Create Users table for authentication (links to Customers/Admins)
CREATE TABLE IF NOT EXISTS Users (
    UserId INT AUTO_INCREMENT PRIMARY KEY,
    Email VARCHAR(255) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    UserType ENUM('Customer', 'Admin') NOT NULL,
    CustomerId INT NULL,
    AdminId INT NULL,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (Email),
    FOREIGN KEY (CustomerId) REFERENCES Customers(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (AdminId) REFERENCES Admins(admin_id) ON DELETE CASCADE
);

-- 2. Create Books table (book-specific inventory)
CREATE TABLE IF NOT EXISTS Books (
    BookId INT AUTO_INCREMENT PRIMARY KEY,
    ISBN VARCHAR(20) NOT NULL,
    Title VARCHAR(255) NOT NULL,
    Author VARCHAR(255) NOT NULL,
    Edition VARCHAR(50) NOT NULL,
    Condition VARCHAR(50) NOT NULL,
    SellingPrice DECIMAL(10,2) NOT NULL,
    AcquisitionCost DECIMAL(10,2) NOT NULL,
    StockQuantity INT NOT NULL DEFAULT 0,
    Course VARCHAR(100) NULL,
    Major VARCHAR(100) NULL,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_isbn (ISBN)
);

-- 3. Add missing fields to SellSubmission
ALTER TABLE SellSubmission
ADD COLUMN IF NOT EXISTS ISBN VARCHAR(20),
ADD COLUMN IF NOT EXISTS Author VARCHAR(255),
ADD COLUMN IF NOT EXISTS Edition VARCHAR(50),
ADD COLUMN IF NOT EXISTS Condition VARCHAR(50),
ADD COLUMN IF NOT EXISTS Course VARCHAR(100) NULL,
ADD COLUMN IF NOT EXISTS Major VARCHAR(100) NULL,
ADD COLUMN IF NOT EXISTS UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- 4. Create PurchaseOrders (codebase uses this name, maps to your Orders)
CREATE TABLE IF NOT EXISTS PurchaseOrders (
    OrderId INT AUTO_INCREMENT PRIMARY KEY,
    UserId INT NOT NULL,
    Status VARCHAR(50) NOT NULL DEFAULT 'New',
    TotalAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (UserId) REFERENCES Users(UserId)
);

-- 5. Create OrderLineItems (codebase uses this name)
CREATE TABLE IF NOT EXISTS OrderLineItems (
    LineItemId INT AUTO_INCREMENT PRIMARY KEY,
    OrderId INT NOT NULL,
    BookId INT NOT NULL,
    Quantity INT NOT NULL,
    PriceEach DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (OrderId) REFERENCES PurchaseOrders(OrderId) ON DELETE CASCADE,
    FOREIGN KEY (BookId) REFERENCES Books(BookId)
);

-- 6. Update ShoppingCart to use Users instead of Customers (optional)
-- ALTER TABLE ShoppingCart ADD COLUMN UserId INT;
-- ALTER TABLE ShoppingCart ADD FOREIGN KEY (UserId) REFERENCES Users(UserId);

-- 7. Create ShoppingCartItems for Books (if using Books in cart)
CREATE TABLE IF NOT EXISTS ShoppingCartItems (
    CartItemId INT AUTO_INCREMENT PRIMARY KEY,
    CartId INT NOT NULL,
    BookId INT NOT NULL,
    Quantity INT NOT NULL DEFAULT 1,
    UNIQUE(CartId, BookId),
    FOREIGN KEY (CartId) REFERENCES ShoppingCart(cart_id) ON DELETE CASCADE,
    FOREIGN KEY (BookId) REFERENCES Books(BookId)
);

