using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using MongoDB.Driver;
using System;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", builder =>
    {
        builder.AllowAnyOrigin()
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

// Configure MongoDB
var mongoUrl = builder.Configuration["MongoDB:Url"] ?? throw new InvalidOperationException("MongoDB URL not configured");
var databaseName = builder.Configuration["MongoDB:DatabaseName"] ?? throw new InvalidOperationException("Database name not configured");
var client = new MongoClient(mongoUrl);
var database = client.GetDatabase(databaseName);

builder.Services.AddSingleton<IMongoDatabase>(database);

// Initialize database
await InitializeDatabase(database);

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();
app.MapGet("/", () => new { Message = "Welcome to HomeChef API" });

app.Run();

async Task InitializeDatabase(IMongoDatabase database)
{
    var adminSettingsCollection = database.GetCollection<AdminSettings>("admin_settings");
    var usersCollection = database.GetCollection<User>("users");

    var settings = await adminSettingsCollection.Find(_ => true).FirstOrDefaultAsync();
    if (settings == null)
    {
        await adminSettingsCollection.InsertOneAsync(new AdminSettings
        {
            CommissionPercentage = 10.0,
            MaxChefBalance = 5000.0
        });
        Console.WriteLine("Created default admin settings");
    }

    var admin = await usersCollection.Find(u => u.Role == "admin").FirstOrDefaultAsync();
    if (admin == null)
    {
        await usersCollection.InsertOneAsync(new User
        {
            Email = "admin@gmail.com",
            Password = "admin123",
            Role = "admin",
            Name = "Admin",
            Phone = "1234567890",
            Address = "HomeChef HQ",
            CreatedAt = DateTime.UtcNow
        });
        Console.WriteLine("Created default admin user");
    }
}

// Models (simplified for brevity)
public class AdminSettings
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public double CommissionPercentage { get; set; }
    public double MaxChefBalance { get; set; }
}

public class User
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public string Email { get; set; }
    public string Password { get; set; }
    public string Role { get; set; }
    public string Name { get; set; }
    public string Phone { get; set; }
    public string Address { get; set; }
    public DateTime CreatedAt { get; set; }
}