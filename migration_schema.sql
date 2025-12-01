-- Migration script to integrate existing schema with codebase requirements

USE w080yl1w29zmijpw;

-- 1. Add password fields to Customers and Admins for authentication
-- OR create a unified Users table that links to both

-- Option A: Add password fields directly (simpler, but duplicates auth logic)
ALTER TABLE Customers 
ADD COLUMN IF NOT EXISTS PasswordHash VARCHAR(255) AFTER email,
ADD COLUMN IF NOT EXISTS UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE Admins 
ADD COLUMN IF NOT EXISTS PasswordHash VARCHAR(255) AFTER email,
ADD COLUMN IF NOT EXISTS UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Option B: Create unified Users table for authentication (recommended)
CREATE TABLE IF NOT EXISTS Users (
    UserId INT AUTO_INCREMENT PRIMARY KEY,
    Email VARCHAR(255) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    UserType ENUM('Customer', 'Admin') NOT NULL DEFAULT 'Customer',
    CustomerId INT NULL,
    AdminId INT NULL,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (Email),
    INDEX idx_customer (CustomerId),
    INDEX idx_admin (AdminId),
    FOREIGN KEY (CustomerId) REFERENCES Customers(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (AdminId) REFERENCES Admins(admin_id) ON DELETE CASCADE,
    CONSTRAINT chk_user_type CHECK (
        (UserType = 'Customer' AND CustomerId IS NOT NULL AND AdminId IS NULL) OR
        (UserType = 'Admin' AND AdminId IS NOT NULL AND CustomerId IS NULL)
    )
);

-- 2. Create Books table (book-specific, more detailed than Products)
CREATE TABLE IF NOT EXISTS Books (
    BookId INT AUTO_INCREMENT PRIMARY KEY,
    ISBN VARCHAR(20) NOT NULL,
    Title VARCHAR(255) NOT NULL,
    Author VARCHAR(255) NOT NULL,
    Edition VARCHAR(50) NOT NULL,
    Condition VARCHAR(50) NOT NULL, -- 'new', 'good', 'fair'
    SellingPrice DECIMAL(10,2) NOT NULL,
    AcquisitionCost DECIMAL(10,2) NOT NULL,
    StockQuantity INT NOT NULL DEFAULT 0,
    Course VARCHAR(100) NULL,
    Major VARCHAR(100) NULL,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_isbn (ISBN),
    INDEX idx_title (Title),
    INDEX idx_author (Author)
);

-- 3. Adapt SellSubmission to match codebase needs
ALTER TABLE SellSubmission
ADD COLUMN IF NOT EXISTS ISBN VARCHAR(20) AFTER item_name,
ADD COLUMN IF NOT EXISTS Author VARCHAR(255) AFTER ISBN,
ADD COLUMN IF NOT EXISTS Edition VARCHAR(50) AFTER Author,
ADD COLUMN IF NOT EXISTS Condition VARCHAR(50) AFTER Edition,
ADD COLUMN IF NOT EXISTS Course VARCHAR(100) NULL AFTER asking_price,
ADD COLUMN IF NOT EXISTS Major VARCHAR(100) NULL AFTER Course,
ADD COLUMN IF NOT EXISTS UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Rename item_name to Title if it doesn't match
-- ALTER TABLE SellSubmission CHANGE COLUMN item_name Title VARCHAR(150);

-- 4. Ensure Orders table has the fields we need
ALTER TABLE Orders
ADD COLUMN IF NOT EXISTS UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- 5. Create PurchaseOrders view/table for compatibility (or adapt code to use Orders)
-- The codebase uses PurchaseOrders, but you have Orders
-- We can either:
-- A) Create PurchaseOrders as an alias/view
-- B) Adapt the code to use Orders

-- Option: Create PurchaseOrders table that mirrors Orders structure
CREATE TABLE IF NOT EXISTS PurchaseOrders (
    OrderId INT AUTO_INCREMENT PRIMARY KEY,
    UserId INT NOT NULL,
    Status VARCHAR(50) NOT NULL DEFAULT 'New',
    TotalAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (UserId),
    FOREIGN KEY (UserId) REFERENCES Users(UserId)
);

-- 6. Create OrderLineItems table (codebase uses this name)
CREATE TABLE IF NOT EXISTS OrderLineItems (
    LineItemId INT AUTO_INCREMENT PRIMARY KEY,
    OrderId INT NOT NULL,
    BookId INT NOT NULL,
    Quantity INT NOT NULL,
    PriceEach DECIMAL(10,2) NOT NULL,
    INDEX idx_order (OrderId),
    INDEX idx_book (BookId),
    FOREIGN KEY (OrderId) REFERENCES PurchaseOrders(OrderId) ON DELETE CASCADE,
    FOREIGN KEY (BookId) REFERENCES Books(BookId)
);

-- 7. Create ShoppingCartItems table (if it doesn't exist with this exact name)
CREATE TABLE IF NOT EXISTS ShoppingCartItems (
    CartItemId INT AUTO_INCREMENT PRIMARY KEY,
    CartId INT NOT NULL,
    BookId INT NOT NULL,
    Quantity INT NOT NULL DEFAULT 1,
    UNIQUE(CartId, BookId),
    INDEX idx_cart (CartId),
    INDEX idx_book (BookId),
    FOREIGN KEY (CartId) REFERENCES ShoppingCart(cart_id) ON DELETE CASCADE,
    FOREIGN KEY (BookId) REFERENCES Books(BookId)
);

-- Note: You may want to also link ShoppingCart to Users instead of Customers
-- ALTER TABLE ShoppingCart ADD COLUMN UserId INT;
-- ALTER TABLE ShoppingCart ADD FOREIGN KEY (UserId) REFERENCES Users(UserId);

