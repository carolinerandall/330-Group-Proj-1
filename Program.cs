var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register custom services
builder.Services.AddScoped<_330_Group_Proj_1.Services.Database>();
builder.Services.AddScoped<_330_Group_Proj_1.Auth.AuthService>();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    app.MapOpenApi();
}

// CORS must be before UseRouting
app.UseCors();
app.UseRouting();

app.MapControllers();

// Configure port
app.Urls.Add("http://localhost:5236");

// Test database connection endpoint
app.MapGet("/test-connection", async (_330_Group_Proj_1.Services.Database db) =>
{
    try
    {
        using var connection = db.GetConnection();
        await connection.OpenAsync();
        await connection.CloseAsync();
        return Results.Ok(new { success = true, message = "Database connection successful!" });
    }
    catch (Exception ex)
    {
        return Results.Problem(
            detail: ex.Message,
            statusCode: 500,
            title: "Database Connection Failed"
        );
    }
})
.WithName("TestConnection");

// Initialize database tables endpoint
app.MapPost("/init-db", async (_330_Group_Proj_1.Services.Database db) =>
{
    try
    {
        using var connection = db.GetConnection();
        await connection.OpenAsync();

        var tables = new[]
        {
            // Users table for authentication (standalone, can link to Customers/Admins later)
            @"CREATE TABLE IF NOT EXISTS Users (
                UserId INT AUTO_INCREMENT PRIMARY KEY,
                Email VARCHAR(255) NOT NULL UNIQUE,
                PasswordHash VARCHAR(255) NOT NULL,
                UserType ENUM('Customer', 'Admin') NOT NULL DEFAULT 'Customer',
                CustomerId INT NULL,
                AdminId INT NULL,
                CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_email (Email)
            );",
            
            // Books table
            @"CREATE TABLE IF NOT EXISTS Books (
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
            );",
            
            // PurchaseOrders table
            @"CREATE TABLE IF NOT EXISTS PurchaseOrders (
                OrderId INT AUTO_INCREMENT PRIMARY KEY,
                UserId INT NOT NULL,
                Status VARCHAR(50) NOT NULL DEFAULT 'New',
                TotalAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
                CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (UserId) REFERENCES Users(UserId)
            );",
            
            // OrderLineItems table
            @"CREATE TABLE IF NOT EXISTS OrderLineItems (
                LineItemId INT AUTO_INCREMENT PRIMARY KEY,
                OrderId INT NOT NULL,
                BookId INT NOT NULL,
                Quantity INT NOT NULL,
                PriceEach DECIMAL(10,2) NOT NULL,
                FOREIGN KEY (OrderId) REFERENCES PurchaseOrders(OrderId) ON DELETE CASCADE,
                FOREIGN KEY (BookId) REFERENCES Books(BookId)
            );",
            
            // SellSubmissions table (enhance existing if needed)
            @"CREATE TABLE IF NOT EXISTS SellSubmissions (
                SubmissionId INT AUTO_INCREMENT PRIMARY KEY,
                UserId INT NOT NULL,
                Title VARCHAR(255) NOT NULL,
                Author VARCHAR(255) NOT NULL,
                ISBN VARCHAR(20) NOT NULL,
                Edition VARCHAR(50) NOT NULL,
                Condition VARCHAR(50) NOT NULL,
                Course VARCHAR(100) NULL,
                Major VARCHAR(100) NULL,
                AskingPrice DECIMAL(10,2) NOT NULL,
                Status VARCHAR(50) NOT NULL DEFAULT 'Pending',
                CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (UserId) REFERENCES Users(UserId)
            );"
        };

        foreach (var tableSql in tables)
        {
            using var command = new MySqlConnector.MySqlCommand(tableSql, connection);
            await command.ExecuteNonQueryAsync();
        }

        // Add missing columns to existing SellSubmission table if it exists
        var alterStatements = new[]
        {
            "ALTER TABLE SellSubmission ADD COLUMN IF NOT EXISTS ISBN VARCHAR(20)",
            "ALTER TABLE SellSubmission ADD COLUMN IF NOT EXISTS Author VARCHAR(255)",
            "ALTER TABLE SellSubmission ADD COLUMN IF NOT EXISTS Edition VARCHAR(50)",
            "ALTER TABLE SellSubmission ADD COLUMN IF NOT EXISTS Condition VARCHAR(50)",
            "ALTER TABLE SellSubmission ADD COLUMN IF NOT EXISTS Course VARCHAR(100) NULL",
            "ALTER TABLE SellSubmission ADD COLUMN IF NOT EXISTS Major VARCHAR(100) NULL",
            "ALTER TABLE SellSubmission ADD COLUMN IF NOT EXISTS UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        };

        foreach (var alterSql in alterStatements)
        {
            try
            {
                using var command = new MySqlConnector.MySqlCommand(alterSql, connection);
                await command.ExecuteNonQueryAsync();
            }
            catch
            {
                // Column might already exist or table doesn't exist, skip
            }
        }

        return Results.Ok(new { success = true, message = "Database tables initialized successfully!" });
    }
    catch (Exception ex)
    {
        return Results.Problem(
            detail: ex.Message,
            statusCode: 500,
            title: "Database Initialization Failed"
        );
    }
})
.WithName("InitDatabase");

app.Run();
