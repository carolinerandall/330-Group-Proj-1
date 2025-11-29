var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register custom services
builder.Services.AddScoped<_330_Group_Proj_1.Services.Database>();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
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

app.UseCors("AllowAll");
app.UseHttpsRedirection();

app.UseRouting();
app.MapControllers();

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

app.Run();
