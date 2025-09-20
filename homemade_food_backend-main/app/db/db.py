using MongoDB.Driver;
using Microsoft.Extensions.Configuration;
using System;

public class Database
{
    public IMongoCollection<User> UsersCollection { get; }
    public IMongoCollection<ChefProfile> ChefProfilesCollection { get; }
    public IMongoCollection<CustomerOrder> CustomerOrdersCollection { get; }
    public IMongoCollection<Bid> BidsCollection { get; }
    public IMongoCollection<Order> OrdersCollection { get; }
    public IMongoCollection<Feedback> FeedbacksCollection { get; }
    public IMongoCollection<AdminSettings> AdminSettingsCollection { get; }
    public IMongoCollection<Admin> AdminsCollection { get; }
    public IMongoCollection<Conversation> ConversationsCollection { get; }

    public Database(IConfiguration configuration)
    {
        var mongoUrl = configuration["MongoDB:Url"] ?? throw new InvalidOperationException("MongoDB URL not configured");
        var databaseName = configuration["MongoDB:DatabaseName"] ?? throw new InvalidOperationException("Database name not configured");

        var client = new MongoClient(mongoUrl);
        var database = client.GetDatabase(databaseName);

        UsersCollection = database.GetCollection<User>("users");
        ChefProfilesCollection = database.GetCollection<ChefProfile>("chef_profiles");
        CustomerOrdersCollection = database.GetCollection<CustomerOrder>("customer_orders");
        BidsCollection = database.GetCollection<Bid>("bids");
        OrdersCollection = database.GetCollection<Order>("orders");
        FeedbacksCollection = database.GetCollection<Feedback>("feedbacks");
        AdminSettingsCollection = database.GetCollection<AdminSettings>("admin_settings");
        AdminsCollection = database.GetCollection<Admin>("admins");
        ConversationsCollection = database.GetCollection<Conversation>("conversations");
    }
}

// Models (simplified for brevity)
public class ChefProfile
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public string UserId { get; set; }
    public double ChefCredit { get; set; }
    public DateTime? LastCreditUpdate { get; set; }
    public DateTime? CreditResetAt { get; set; }
}

public class CustomerOrder
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public string CustomerId { get; set; }
    public string? ChefId { get; set; }
    public string Status { get; set; }
    public bool IsPost { get; set; }
    public double? Budget { get; set; }
    public DateTime CreatedAt { get; set; }
    public string[] ChefIds { get; set; } = Array.Empty<string>();
}

public class Bid
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public string OrderId { get; set; }
    public string[] ChefIds { get; set; }
}

public class Order
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public string CustomerId { get; set; }
    public string ChefId { get; set; }
    public double TotalAmount { get; set; }
    public string Status { get; set; }
    public DateTime? CompletedAt { get; set; }
    public double CreditAddedToChef { get; set; }
}

public class Feedback
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
}

public class Admin
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public string Email { get; set; }
}

public class Conversation
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public string OrderId { get; set; }
    public string SenderId { get; set; }
    public string SenderRole { get; set; }
    public string Message { get; set; }
    public DateTime CreatedAt { get; set; }
}