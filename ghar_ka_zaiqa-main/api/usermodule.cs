using System;
using System.Collections.Generic;

namespace ChefService.Models
{
    // Enums
    public enum UserRole
    {
        CUSTOMER = 1,
        CHEF = 2,
        ADMIN = 3
    }

    public enum OrderStatus
    {
        POSTED = 1,
        ACCEPTED = 2,
        IN_PROGRESS = 3,
        DELIVERED = 4,
        COMPLETED = 5,
        CANCELLED = 6
    }

    public enum BidStatus
    {
        PENDING = 1,
        ACCEPTED = 2,
        REJECTED = 3
    }

    public enum PaymentStatus
    {
        PENDING = 1,
        COMPLETED = 2
    }

    public enum PaymentMethod
    {
        COD = 1,
        ONLINE = 2
    }

    // User Models
    public class UserBase
    {
        public string Email { get; set; }
        public UserRole Role { get; set; }
    }

    public class UserCreate : UserBase
    {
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

    public class UserResponse : UserBase
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string Phone { get; set; }
        public string Address { get; set; }
        public string ChefCredit { get; set; } = "0";
        public string MaxCreditBalForChef { get; set; } = "5000";
    }

    // Chef Models
    public class BankDetails
    {
        public string AccountNumber { get; set; }
        public string BankName { get; set; }
    }

    public class ChefProfileCreate
    {
        public List<string> Categories { get; set; }
        public string Portfolio { get; set; }
        public BankDetails BankDetails { get; set; }
    }

    public class ChefProfileResponse : ChefProfileCreate
    {
        public string Id { get; set; }
        public string UserId { get; set; }
        public double Balance { get; set; } = 0;
        public double Rating { get; set; } = 0;
        public int FeedbackCount { get; set; } = 0;
    }

    // Customer Order Models
    public class CustomerOrderCreate
    {
        public string FoodName { get; set; }
        public string Category { get; set; }
        public int Quantity { get; set; }
        public double Budget { get; set; }
        public string Description { get; set; }
        public DateTime DeliveryTime { get; set; }
        public string DeliveryAddress { get; set; }
        public bool IsPost { get; set; } = true;
        public string ChefId { get; set; }
        public List<string> ChefIds { get; set; }
    }

    public class CustomerOrderResponse : CustomerOrderCreate
    {
        public string Id { get; set; }
        public string CustomerId { get; set; }
        public OrderStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    // Bid Models
    public class BidCreate
    {
        public string OrderId { get; set; }
        public double Amount { get; set; }
        public string Message { get; set; }
        public string ChefId { get; set; }
    }

    public class BidResponse : BidCreate
    {
        public string Id { get; set; }
        public BidStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    // Order Models
    public class OrderCreate
    {
        public string OrderRequestId { get; set; }
        public string BidId { get; set; }
    }

    public class ConversationCreate
    {
        public string OrderId { get; set; }
        public string Message { get; set; }
        public string SenderRole { get; set; }
    }

    public class OrderResponse
    {
        public string Id { get; set; }
        public string FoodName { get; set; }
        public string Category { get; set; }
        public int Quantity { get; set; }
        public double Budget { get; set; }
        public string Description { get; set; }
        public DateTime DeliveryTime { get; set; }
        public string DeliveryAddress { get; set; }
        public string CustomerId { get; set; }
        public string Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public string PaymentMethod { get; set; }
        public string PaymentStatus { get; set; }
        public string ChefId { get; set; }
        public string OrderRequestId { get; set; }
        public string BidId { get; set; }
        public double Amount { get; set; }
        public double AdminPercentage { get; set; }
        public double AdminAmount { get; set; }
        public double ChefAmount { get; set; }
    }

    // Feedback Models
    public class FeedbackCreate
    {
        public string OrderId { get; set; }
        public int? ChefRating { get; set; }
        public string ChefFeedback { get; set; }
        public int? CustomerRating { get; set; }
        public string CustomerFeedback { get; set; }
    }

    public class FeedbackResponse : FeedbackCreate
    {
        public string Id { get; set; }
        public string CustomerId { get; set; }
        public string ChefId { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    // Admin Models
    public class AdminSettingsUpdate
    {
        public double? CommissionPercentage { get; set; }
        public double? MaxChefBalance { get; set; }
    }

    public class AdminSettingsResponse
    {
        public double CommissionPercentage { get; set; }
        public double MaxChefBalance { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    // Order Update Models
    public class OrderStatusUpdate
    {
        public OrderStatus Status { get; set; }
    }

    public class OrderPaymentUpdate
    {
        public PaymentStatus PaymentStatus { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
    }

    public class ConversationMessage
    {
        public string OrderId { get; set; }
        public string SenderRole { get; set; } // "customer" or "chef"
        public string Message { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }

    public class ConversationResponse : ConversationMessage
    {
        public string Id { get; set; }
        public string SenderId { get; set; }
    }

    public class CompleteOrderRequest
    {
        public string OrderId { get; set; }
        public string Email { get; set; }
        public string PaymentInfo { get; set; }
        public string ChefId { get; set; }
        public double? Budget { get; set; }
    }
}