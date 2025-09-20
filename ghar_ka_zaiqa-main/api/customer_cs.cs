using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using MongoDB.Bson;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

[Route("customer")]
[ApiController]
public class CustomerController : ControllerBase
{
    private readonly Database _database;

    public CustomerController(Database database)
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

    private async Task<User> GetCurrentUser(string email)
    {
        var user = await _database.UsersCollection.Find(u => u.Email == email).FirstOrDefaultAsync();
        if (user == null)
        {
            throw new HttpException(404, "User not found");
        }
        return ConvertObjectId(user);
    }

    [HttpPost("signup")]
    public async Task<UserResponse> Signup([FromBody] UserCreate user)
    {
        var existingUser = await _database.UsersCollection.Find(u => u.Email == user.Email).FirstOrDefaultAsync();
        if (existingUser != null)
        {
            throw new HttpException(400, "Email already registered");
        }

        var userEntity = new User
        {
            Email = user.Email,
            Password = user.Password,
            Role = "customer",
            Name = user.Name,
            Phone = user.Phone,
            Address = user.Address,
            CreatedAt = DateTime.UtcNow
        };

        await _database.UsersCollection.InsertOneAsync(userEntity);
        var createdUser = await _database.UsersCollection.Find(u => u.Id == userEntity.Id).FirstOrDefaultAsync();
        return ConvertObjectId(new UserResponse
        {
            Id = createdUser.Id,
            Email = createdUser.Email,
            Role = createdUser.Role,
            Name = createdUser.Name,
            Phone = createdUser.Phone,
            Address = createdUser.Address,
            CreatedAt = createdUser.CreatedAt
        });
    }

    [HttpPost("login")]
    public async Task<UserResponse> Login([FromBody] UserLogin userData)
    {
        var user = await _database.UsersCollection.Find(u => u.Email == userData.Email && u.Password == userData.Password && u.Role == "customer").FirstOrDefaultAsync();
        if (user == null)
        {
            throw new HttpException(401, "Invalid email or password");
        }
        return ConvertObjectId(new UserResponse
        {
            Id = user.Id,
            Email = user.Email,
            Role = user.Role,
            Name = user.Name,
            Phone = user.Phone,
            Address = user.Address,
            CreatedAt = user.CreatedAt
        });
    }

    [HttpPost("post")]
    public async Task<CustomerOrderResponse> CreateOrder([FromBody] CustomerOrderCreate order, [FromQuery] string email)
    {
        var user = await GetCurrentUser(email);
        if (user.Role != "customer")
        {
            throw new HttpException(403, "Only customers can create orders");
        }

        var orderEntity = new CustomerOrder
        {
            CustomerId = user.Id,
            Status = "posted",
            IsPost = true,
            Budget = order.Budget,
            CreatedAt = DateTime.UtcNow
        };

        await _database.CustomerOrdersCollection.InsertOneAsync(orderEntity);
        var createdOrder = await _database.CustomerOrdersCollection.Find(o => o.Id == orderEntity.Id).FirstOrDefaultAsync();
        return ConvertObjectId(new CustomerOrderResponse
        {
            Id = createdOrder.Id,
            CustomerId = createdOrder.CustomerId,
            Status = createdOrder.Status,
            IsPost = createdOrder.IsPost,
            Budget = createdOrder.Budget,
            CreatedAt = createdOrder.CreatedAt
        });
    }

    [HttpGet("post")]
    public async Task<List<CustomerOrderResponse>> GetCustomerOrders([FromQuery] string email, [FromQuery] bool? isPost = true)
    {
        var user = await GetCurrentUser(email);
        if (user.Role != "customer" && user.Role != "chef")
        {
            throw new HttpException(403, "You cannot view the orders");
        }

        List<CustomerOrder> orders;
        if (user.Role == "customer")
        {
            orders = await _database.CustomerOrdersCollection.Find(o => o.CustomerId == user.Id && o.IsPost == isPost).ToListAsync();
        }
        else
        {
            orders = await _database.CustomerOrdersCollection.Find(o => o.IsPost == isPost || o.ChefId == user.Id).ToListAsync();
        }

        return orders.Select(o => ConvertObjectId(new CustomerOrderResponse
        {
            Id = o.Id,
            CustomerId = o.CustomerId,
            ChefId = o.ChefId,
            Status = o.Status,
            IsPost = o.IsPost,
            Budget = o.Budget,
            CreatedAt = o.CreatedAt
        })).ToList();
    }

    [HttpPost("post/complete")]
    public async Task<OrderResponse> CompleteOrder([FromBody] CompleteOrderRequest payload)
    {
        var user = await GetCurrentUser(payload.Email);
        if (user.Role != "customer")
        {
            throw new HttpException(403, "Only customers can complete orders");
        }

        var order = await _database.CustomerOrdersCollection.Find(o => o.Id == ObjectId.Parse(payload.OrderId) && o.CustomerId == user.Id).FirstOrDefaultAsync();
        if (order == null)
        {
            throw new HttpException(404, "Order not found");
        }

        var update = Builders<CustomerOrder>.Update
            .Set(o => o.Status, "accepted")
            .Set(o => o.PaymentStatus, "pending")
            .Set(o => o.IsPost, false);
        if (!string.IsNullOrEmpty(payload.ChefId))
        {
            update = update.Set(o => o.ChefId, payload.ChefId);
        }
        if (payload.Budget.HasValue)
        {
            update = update.Set(o => o.Budget, payload.Budget.Value);
        }

        await _database.CustomerOrdersCollection.UpdateOneAsync(o => o.Id == ObjectId.Parse(payload.OrderId), update);
        var updatedOrder = await _database.CustomerOrdersCollection.Find(o => o.Id == ObjectId.Parse(payload.OrderId)).FirstOrDefaultAsync();
        return ConvertObjectId(new OrderResponse
        {
            Id = updatedOrder.Id,
            CustomerId = updatedOrder.CustomerId,
            ChefId = updatedOrder.ChefId,
            Status = updatedOrder.Status,
            Budget = updatedOrder.Budget
        });
    }

    [HttpGet("order/{orderId}/bids")]
    public async Task<object> GetOrderBids(string orderId, [FromQuery] string email, [FromQuery] string? message = null, [FromQuery] string? senderRole = null)
    {
        var user = await GetCurrentUser(email);

        if (user.Role != senderRole)
        {
            var conversations = await _database.ConversationsCollection.Find(c => c.OrderId == orderId).SortBy(c => c.CreatedAt).ToListAsync();
            var conversationResponses = new List<ConversationResponse>();
            foreach (var msg in conversations)
            {
                var sender = await _database.UsersCollection.Find(u => u.Id == ObjectId.Parse(msg.SenderId)).FirstOrDefaultAsync();
                conversationResponses.Add(ConvertObjectId(new ConversationResponse
                {
                    Id = msg.Id,
                    OrderId = msg.OrderId,
                    SenderId = msg.SenderId,
                    SenderRole = msg.SenderRole,
                    Message = msg.Message,
                    CreatedAt = msg.CreatedAt,
                    SenderName = sender?.Name
                }));
            }
            return new { Bids = new List<object>(), Conversations = conversationResponses };
        }

        if (user.Role == "chef")
        {
            await _database.CustomerOrdersCollection.UpdateOneAsync(
                o => o.Id == ObjectId.Parse(orderId) && !o.ChefIds.Contains(user.Id),
                Builders<CustomerOrder>.Update.Push(o => o.ChefIds, user.Id)
            );
        }

        var order = await _database.CustomerOrdersCollection.Find(o => o.Id == ObjectId.Parse(orderId)).FirstOrDefaultAsync();
        bool isCustomer = order != null && order.CustomerId == user.Id && user.Role == "customer";
        bool isChef = order != null && user.Role == "chef" && order.ChefIds.Contains(user.Id);

        if (!isCustomer && !isChef)
        {
            throw new HttpException(404, "Order not found");
        }

        if (!string.IsNullOrEmpty(message) && !string.IsNullOrEmpty(senderRole))
        {
            var msgData = new Conversation
            {
                OrderId = orderId,
                SenderId = user.Id,
                SenderRole = senderRole,
                Message = message,
                CreatedAt = DateTime.UtcNow
            };
            await _database.ConversationsCollection.InsertOneAsync(msgData);
        }

        var bids = await _database.BidsCollection.Find(b => b.OrderId == orderId).ToListAsync();
        var bidResponses = new List<BidResponse>();
        foreach (var bid in bids)
        {
            var chef = await _database.UsersCollection.Find(u => u.Id == ObjectId.Parse(bid.ChefIds.First())).FirstOrDefaultAsync();
            bidResponses.Add(ConvertObjectId(new BidResponse
            {
                Id = bid.Id,
                OrderId = bid.OrderId,
                ChefIds = bid.ChefIds,
                ChefName = chef?.Name
            }));
        }

        var conversations = await _database.ConversationsCollection.Find(c => c.OrderId == orderId).SortBy(c => c.CreatedAt).ToListAsync();
        var conversationResponses = new List<ConversationResponse>();
        foreach (var msg in conversations)
        {
            var sender = await _database.UsersCollection.Find(u => u.Id == ObjectId.Parse(msg.SenderId)).FirstOrDefaultAsync();
            conversationResponses.Add(ConvertObjectId(new ConversationResponse
            {
                Id = msg.Id,
                OrderId = msg.OrderId,
                SenderId = msg.SenderId,
                SenderRole = msg.SenderRole,
                Message = msg.Message,
                CreatedAt = msg.CreatedAt,
                SenderName = sender?.Name
            }));
        }

        return new
        {
            Bids = bidResponses,
            Conversations = conversationResponses
        };
    }
}

// Models and Exception
public class HttpException : Exception
{
    public int StatusCode { get; }
    public HttpException(int statusCode, string message) : base(message) => StatusCode = statusCode;
}

public class UserCreate
{
    public string Email { get; set; }
    public string Password { get; set; }
    public string Name { get; set; }
    public string Phone { get; set; }
    public string Address { get; set; }
}

public class UserLogin
{
    public string Email { get; set; }
    public string Password { get; set; }
}

public class UserResponse
{
    public string Id { get; set; }
    public string Email { get; set; }
    public string Role { get; set; }
    public string Name { get; set; }
    public string Phone { get; set; }
    public string Address { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CustomerOrderCreate
{
    public double? Budget { get; set; }
}

public class CustomerOrderResponse
{
    public string Id { get; set; }
    public string CustomerId { get; set; }
    public string? ChefId { get; set; }
    public string Status { get; set; }
    public bool IsPost { get; set; }
    public double? Budget { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CompleteOrderRequest
{
    public string Email { get; set; }
    public string OrderId { get; set; }
    public string? ChefId { get; set; }
    public double? Budget { get; set; }
}

public class OrderResponse
{
    public string Id { get; set; }
    public string CustomerId { get; set; }
    public string? ChefId { get; set; }
    public string Status { get; set; }
    public double? Budget { get; set; }
}

public class BidResponse
{
    public string Id { get; set; }
    public string OrderId { get; set; }
    public string[] ChefIds { get; set; }
    public string? ChefName { get; set; }
}

public class ConversationResponse
{
    public string Id { get; set; }
    public string OrderId { get; set; }
    public string SenderId { get; set; }
    public string SenderRole { get; set; }
    public string Message { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? SenderName { get; set; }
}