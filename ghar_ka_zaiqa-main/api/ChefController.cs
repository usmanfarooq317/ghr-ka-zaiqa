using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using MongoDB.Driver;
using Newtonsoft.Json;

namespace ChefService.Controllers
{
    [Route("api/chef")]
    [ApiController]
    public class ChefController : ControllerBase
    {
        private readonly IMongoDatabase _database;
        private readonly IMongoCollection<BsonDocument> _usersCollection;
        private readonly IMongoCollection<BsonDocument> _chefProfilesCollection;
        private readonly IMongoCollection<BsonDocument> _customerOrdersCollection;
        private readonly IMongoCollection<BsonDocument> _bidsCollection;
        private readonly IMongoCollection<BsonDocument> _ordersCollection;
        private readonly IMongoCollection<BsonDocument> _feedbacksCollection;
        private readonly IMongoCollection<BsonDocument> _adminSettingsCollection;

        public ChefController(IMongoDatabase database)
        {
            _database = database;
            _usersCollection = database.GetCollection<BsonDocument>("users");
            _chefProfilesCollection = database.GetCollection<BsonDocument>("chef_profiles");
            _customerOrdersCollection = database.GetCollection<BsonDocument>("customer_orders");
            _bidsCollection = database.GetCollection<BsonDocument>("bids");
            _ordersCollection = database.GetCollection<BsonDocument>("orders");
            _feedbacksCollection = database.GetCollection<BsonDocument>("feedbacks");
            _adminSettingsCollection = database.GetCollection<BsonDocument>("admin_settings");
        }

        // Helper method to convert ObjectId to string
        private BsonDocument ConvertObjectId(BsonDocument item)
        {
            item["id"] = item["_id"].ToString();
            item.Remove("_id");
            return item;
        }

        // Auth helper - simple and without token
        private async Task<BsonDocument> GetCurrentUser(string email)
        {
            var filter = Builders<BsonDocument>.Filter.Eq("email", email);
            var user = await _usersCollection.Find(filter).FirstOrDefaultAsync();
            
            if (user == null)
            {
                throw new Exception("User not found");
            }
            
            return ConvertObjectId(user);
        }

        // Chef signup
        [HttpPost("signup")]
        public async Task<IActionResult> ChefSignup([FromBody] BsonDocument user)
        {
            // Check if email already exists
            var emailFilter = Builders<BsonDocument>.Filter.Eq("email", user["email"].AsString);
            var existingUser = await _usersCollection.Find(emailFilter).FirstOrDefaultAsync();
            
            if (existingUser != null)
            {
                return BadRequest("Email already registered");
            }
            
            // Set role as chef
            user["role"] = "chef";
            user["created_at"] = DateTime.Now;
            user["chef_credit"] = "0";
            user["max_credit_bal_for_chef"] = "5000";
            
            // Insert user to database
            await _usersCollection.InsertOneAsync(user);
            
            // Get created user
            var createdUser = await _usersCollection.Find(emailFilter).FirstOrDefaultAsync();
            return Ok(ConvertObjectId(createdUser));
        }

        // Chef login
        [HttpPost("login")]
        public async Task<IActionResult> ChefLogin([FromBody] BsonDocument userData)
        {
            var filter = Builders<BsonDocument>.Filter.And(
                Builders<BsonDocument>.Filter.Eq("email", userData["email"].AsString),
                Builders<BsonDocument>.Filter.Eq("password", userData["password"].AsString),
                Builders<BsonDocument>.Filter.Eq("role", "chef")
            );
            
            var user = await _usersCollection.Find(filter).FirstOrDefaultAsync();
            
            if (user == null)
            {
                return Unauthorized("Invalid email or password");
            }
            
            if (!user.Contains("chef_credit"))
            {
                user["chef_credit"] = 0;
                user["max_credit_bal_for_chef"] = 5000;
            }
            
            return Ok(ConvertObjectId(user));
        }

        // Update order status
        [HttpPut("order/{orderId}/status")]
        public async Task<IActionResult> UpdateOrderStatus(string orderId, [FromBody] BsonDocument statusUpdate, [FromQuery] string email)
        {
            var user = await GetCurrentUser(email);
            
            if (user["role"].AsString != "chef")
            {
                return Forbid("Only chefs can update order status");
            }
            
            // Check if order exists and belongs to the chef
            var orderFilter = Builders<BsonDocument>.Filter.And(
                Builders<BsonDocument>.Filter.Eq("_id", ObjectId.Parse(orderId)),
                Builders<BsonDocument>.Filter.Eq("chef_id", user["id"].AsString)
            );
            
            var order = await _ordersCollection.Find(orderFilter).FirstOrDefaultAsync();
            
            if (order == null)
            {
                return NotFound("Order not found");
            }
            
            // Update order status
            var update = Builders<BsonDocument>.Update.Set("status", statusUpdate["status"].AsString);
            await _ordersCollection.UpdateOneAsync(orderFilter, update);
            
            var updatedOrder = await _ordersCollection.Find(orderFilter).FirstOrDefaultAsync();
            return Ok(ConvertObjectId(updatedOrder));
        }

        // Get chef balance
        [HttpGet("balance")]
        public async Task<IActionResult> GetChefBalance([FromQuery] string email)
        {
            var user = await GetCurrentUser(email);
            
            if (user["role"].AsString != "chef")
            {
                return Forbid("Only chefs can view their balance");
            }
            
            var profileFilter = Builders<BsonDocument>.Filter.Eq("user_id", user["id"].AsString);
            var chefProfile = await _chefProfilesCollection.Find(profileFilter).FirstOrDefaultAsync();
            
            if (chefProfile == null)
            {
                return NotFound("Chef profile not found");
            }
            
            return Ok(new
            {
                balance = chefProfile["balance"].AsDouble,
                currency = "USD"
            });
        }

        // Pay balance to admin
        [HttpPost("pay-balance")]
        public async Task<IActionResult> PayBalance([FromBody] double paymentAmount, [FromQuery] string email)
        {
            var user = await GetCurrentUser(email);
            
            if (user["role"].AsString != "chef")
            {
                return Forbid("Only chefs can pay balances");
            }
            
            var profileFilter = Builders<BsonDocument>.Filter.Eq("user_id", user["id"].AsString);
            var chefProfile = await _chefProfilesCollection.Find(profileFilter).FirstOrDefaultAsync();
            
            if (chefProfile == null)
            {
                return NotFound("Chef profile not found");
            }
            
            if (paymentAmount <= 0)
            {
                return BadRequest("Payment amount must be greater than zero");
            }
            
            if (paymentAmount > chefProfile["balance"].AsDouble)
            {
                return BadRequest("Payment amount exceeds your balance");
            }
            
            // Update chef's balance
            var newBalance = chefProfile["balance"].AsDouble - paymentAmount;
            var update = Builders<BsonDocument>.Update.Set("balance", newBalance);
            await _chefProfilesCollection.UpdateOneAsync(profileFilter, update);
            
            return Ok(new
            {
                success = true,
                paid_amount = paymentAmount,
                new_balance = newBalance,
                currency = "USD"
            });
        }
    }
}