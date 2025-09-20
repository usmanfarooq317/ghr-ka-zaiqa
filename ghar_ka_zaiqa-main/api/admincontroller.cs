using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using MongoDB.Bson;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

[Route("admin")]
[ApiController]
public class AdminController : ControllerBase
{
    private readonly Database _database;

    public AdminController(Database database)
    {
        _database = database;
    }

    private static T ConvertObjectId<T>(T item) where T : class
    {
        var document = item as dynamic;
        if (document.Id != null)
        {
            document.Id = document.Id.ToString();
        }
        return item;
    }

    private async Task<Admin> VerifyAdmin(string email)
    {
        var admin = await _database.AdminsCollection.Find(a => a.Email == email).FirstOrDefaultAsync();
        if (admin == null)
        {
            throw new HttpException(403, "Not authorized as admin");
        }
        return admin;
    }

    [HttpPost("setup-admin")]
    public async Task<object> SetupAdmin([FromQuery] string email)
    {
        var existing = await _database.AdminsCollection.Find(a => a.Email == email).FirstOrDefaultAsync();
        if (existing != null)
        {
            return new { Message = "Admin already exists" };
        }

        await _database.AdminsCollection.InsertOneAsync(new Admin { Email = email });
        return new { Message = $"Admin {email} added successfully" };
    }

    [HttpGet("settings")]
    public async Task<AdminSettingsResponse> GetAdminSettings([FromQuery] string email)
    {
        await VerifyAdmin(email);
        var settings = await _database.AdminSettingsCollection.Find(_ => true).FirstOrDefaultAsync();
        if (settings == null)
        {
            var defaultSettings = new AdminSettings
            {
                MaxCreditBalForChef = 5000.0,
                AdminServiceChargesInPercent = 10.0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            await _database.AdminSettingsCollection.InsertOneAsync(defaultSettings);
            settings = await _database.AdminSettingsCollection.Find(_ => true).FirstOrDefaultAsync();
        }
        return ConvertObjectId(new AdminSettingsResponse
        {
            Id = settings.Id,
            MaxCreditBalForChef = settings.MaxCreditBalForChef,
            AdminServiceChargesInPercent = settings.AdminServiceChargesInPercent,
            CreatedAt = settings.CreatedAt,
            UpdatedAt = settings.UpdatedAt
        });
    }

    [HttpPut("settings")]
    public async Task<AdminSettingsResponse> UpdateAdminSettings([FromBody] AdminSettingsUpdate settings, [FromQuery] string email)
    {
        await VerifyAdmin(email);
        var existingSettings = await _database.AdminSettingsCollection.Find(_ => true).FirstOrDefaultAsync();

        var update = Builders<AdminSettings>.Update
            .Set(s => s.UpdatedAt, DateTime.UtcNow);
        if (settings.MaxCreditBalForChef.HasValue)
        {
            update = update.Set(s => s.MaxCreditBalForChef, settings.MaxCreditBalForChef.Value);
        }
        if (settings.AdminServiceChargesInPercent.HasValue)
        {
            update = update.Set(s => s.AdminServiceChargesInPercent, settings.AdminServiceChargesInPercent.Value);
        }

        if (existingSettings != null)
        {
            await _database.AdminSettingsCollection.UpdateOneAsync(s => s.Id == existingSettings.Id, update);
        }
        else
        {
            var newSettings = new AdminSettings
            {
                MaxCreditBalForChef = settings.MaxCreditBalForChef ?? 5000.0,
                AdminServiceChargesInPercent = settings.AdminServiceChargesInPercent ?? 10.0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            await _database.AdminSettingsCollection.InsertOneAsync(newSettings);
        }

        var updatedSettings = await _database.AdminSettingsCollection.Find(_ => true).FirstOrDefaultAsync();
        return ConvertObjectId(new AdminSettingsResponse
        {
            Id = updatedSettings.Id,
            MaxCreditBalForChef = updatedSettings.MaxCreditBalForChef,
            AdminServiceChargesInPercent = updatedSettings.AdminServiceChargesInPercent,
            CreatedAt = updatedSettings.CreatedAt,
            UpdatedAt = updatedSettings.UpdatedAt
        });
    }

    [HttpGet("chefs")]
    public async Task<List<ChefProfileResponse>> GetAllChefsWithCredits([FromQuery] string email)
    {
        await VerifyAdmin(email);
        var settings = await _database.AdminSettingsCollection.Find(_ => true).FirstOrDefaultAsync();
        var maxCreditLimit = settings?.MaxCreditBalForChef ?? 5000.0;

        var chefs = await _database.ChefProfilesCollection.Find(_ => true).ToListAsync();
        var chefResponses = new List<ChefProfileResponse>();
        foreach (var chef in chefs)
        {
            var user = await _database.UsersCollection.Find(u => u.Id == ObjectId.Parse(chef.UserId)).FirstOrDefaultAsync();
            var chefCredit = chef.ChefCredit;
            chefResponses.Add(ConvertObjectId(new ChefProfileResponse
            {
                Id = chef.Id,
                UserId = chef.UserId,
                ChefCredit = chefCredit,
                ChefName = user?.Name,
                ChefEmail = user?.Email,
                ChefPhone = user?.Phone,
                CreditLimitExceeded = chefCredit > maxCreditLimit,
                CreditWarning = chefCredit > (maxCreditLimit * 0.8),
                MaxCreditLimit = maxCreditLimit
            }));
        }
        return chefResponses;
    }

    [HttpPost("chefs/{chefId}/reset-credit")]
    public async Task<object> ResetChefCredit(string chefId, [FromQuery] string email)
    {
        await VerifyAdmin(email);
        var result = await _database.ChefProfilesCollection.UpdateOneAsync(
            c => c.Id == ObjectId.Parse(chefId),
            Builders<ChefProfile>.Update
                .Set(c => c.ChefCredit, 0.0)
                .Set(c => c.CreditResetAt, DateTime.UtcNow)
        );

        if (result.ModifiedCount == 0)
        {
            throw new HttpException(404, "Chef not found");
        }
        return new { Message = "Chef credit reset to 0 successfully" };
    }

    [HttpPost("orders/{orderId}/complete-deal")]
    public async Task<object> CompleteDealAndAddCredit(string orderId, [FromQuery] string email)
    {
        await VerifyAdmin(email);
        var order = await _database.OrdersCollection.Find(o => o.Id == ObjectId.Parse(orderId)).FirstOrDefaultAsync();
        if (order == null)
        {
            throw new HttpException(404, "Order not found");
        }

        if (order.Status == "completed")
        {
            throw new HttpException(400, "Order already completed");
        }

        var settings = await _database.AdminSettingsCollection.Find(_ => true).FirstOrDefaultAsync();
        if (settings == null)
        {
            throw new HttpException(404, "Admin settings not configured");
        }

        var serviceChargePercent = settings.AdminServiceChargesInPercent;
        var creditToAdd = order.TotalAmount * (serviceChargePercent / 100);

        await _database.OrdersCollection.UpdateOneAsync(
            o => o.Id == ObjectId.Parse(orderId),
            Builders<Order>.Update
                .Set(o => o.Status, "completed")
                .Set(o => o.CompletedAt, DateTime.UtcNow)
                .Set(o => o.CreditAddedToChef, creditToAdd)
        );

        var chefUpdateResult = await _database.ChefProfilesCollection.UpdateOneAsync(
            c => c.Id == ObjectId.Parse(order.ChefId),
            Builders<ChefProfile>.Update
                .Inc(c => c.ChefCredit, creditToAdd)
                .Set(c => c.LastCreditUpdate, DateTime.UtcNow)
        );

        if (chefUpdateResult.ModifiedCount == 0)
        {
            throw new HttpException(404, "Chef not found");
        }

        var chef = await _database.ChefProfilesCollection.Find(c => c.Id == ObjectId.Parse(order.ChefId)).FirstOrDefaultAsync();
        var maxCreditLimit = settings.MaxCreditBalForChef;
        var newCreditBalance = chef.ChefCredit;

        var response = new
        {
            Message = "Deal completed successfully",
            OrderId = orderId,
            CreditAdded = creditToAdd,
            ChefNewCreditBalance = newCreditBalance,
            ServiceChargePercent = serviceChargePercent
        };

        if (newCreditBalance > maxCreditLimit)
        {
            return new
            {
                response.Message,
                response.OrderId,
                response.CreditAdded,
                response.ChefNewCreditBalance,
                response.ServiceChargePercent,
                Warning = $"Chef credit limit exceeded! Current: {newCreditBalance}, Limit: {maxCreditLimit}",
                CreditLimitExceeded = true
            };
        }
        else if (newCreditBalance > (maxCreditLimit * 0.8))
        {
            return new
            {
                response.Message,
                response.OrderId,
                response.CreditAdded,
                response.ChefNewCreditBalance,
                response.ServiceChargePercent,
                Warning = $"Chef approaching credit limit! Current: {newCreditBalance}, Limit: {maxCreditLimit}",
                CreditWarning = true
            };
        }

        return response;
    }

    [HttpGet("orders")]
    public async Task<List<OrderResponse>> GetAllOrdersWithCompletionInfo([FromQuery] string email)
    {
        await VerifyAdmin(email);
        var orders = await _database.OrdersCollection.Find(_ => true).ToListAsync();
        var orderResponses = new List<OrderResponse>();
        foreach (var order in orders)
        {
            var customer = await _database.UsersCollection.Find(u => u.Id == ObjectId.Parse(order.CustomerId)).FirstOrDefaultAsync();
            var chef = await _database.UsersCollection.Find(u => u.Id == ObjectId.Parse(order.ChefId)).FirstOrDefaultAsync();
            orderResponses.Add(ConvertObjectId(new OrderResponse
            {
                Id = order.Id,
                CustomerId = order.CustomerId,
                ChefId = order.ChefId,
                Status = order.Status,
                Budget = order.TotalAmount,
                CustomerName = customer?.Name,
                CustomerPhone = customer?.Phone,
                ChefName = chef?.Name,
                CanCompleteDeal = order.Status != "completed",
                CreditAddedToChef = order.CreditAddedToChef
            }));
        }
        return orderResponses;
    }

    [HttpGet("chefs/credit-warnings")]
    public async Task<object> GetChefsWithCreditWarnings([FromQuery] string email)
    {
        await VerifyAdmin(email);
        var settings = await _database.AdminSettingsCollection.Find(_ => true).FirstOrDefaultAsync();
        var maxCreditLimit = settings?.MaxCreditBalForChef ?? 5000.0;

        var warningChefs = new List<object>();
        var exceededChefs = new List<object>();

        var chefs = await _database.ChefProfilesCollection.Find(_ => true).ToListAsync();
        foreach (var chef in chefs)
        {
            var chefCredit = chef.ChefCredit;
            var user = await _database.UsersCollection.Find(u => u.Id == ObjectId.Parse(chef.UserId)).FirstOrDefaultAsync();

            if (chefCredit > maxCreditLimit)
            {
                exceededChefs.Add(new
                {
                    ChefId = chef.Id.ToString(),
                    ChefName = user?.Name ?? "",
                    ChefEmail = user?.Email ?? "",
                    CurrentCredit = chefCredit,
                    MaxCreditLimit = maxCreditLimit,
                    ExcessAmount = chefCredit - maxCreditLimit
                });
            }
            else if (chefCredit > (maxCreditLimit * 0.8))
            {
                warningChefs.Add(new
                {
                    ChefId = chef.Id.ToString(),
                    ChefName = user?.Name ?? "",
                    ChefEmail = user?.Email ?? "",
                    CurrentCredit = chefCredit,
                    MaxCreditLimit = maxCreditLimit,
                    WarningThreshold = maxCreditLimit * 0.8
                });
            }
        }

        return new
        {
            CreditLimitExceeded = exceededChefs,
            CreditWarnings = warningChefs,
            MaxCreditLimit = maxCreditLimit,
            TotalExceeded = exceededChefs.Count,
            TotalWarnings = warningChefs.Count
        };
    }
}

// Models
public class AdminSettings
{
    public MongoDB.Bson.BsonObjectId Id { get; set; }
    public double MaxCreditBalForChef { get; set; }
    public double AdminServiceChargesInPercent { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class AdminSettingsUpdate
{
    public double? MaxCreditBalForChef { get; set; }
    public double? AdminServiceChargesInPercent { get; set; }
}

public class AdminSettingsResponse
{
    public string Id { get; set; }
    public double MaxCreditBalForChef { get; set; }
    public double AdminServiceChargesInPercent { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class ChefProfileResponse
{
    public string Id { get; set; }
    public string UserId { get; set; }
    public double ChefCredit { get; set; }
    public string? ChefName { get; set; }
    public string? ChefEmail { get; set; }
    public string? ChefPhone { get; set; }
    public bool CreditLimitExceeded { get; set; }
    public bool CreditWarning { get; set; }
    public double MaxCreditLimit { get; set; }
}