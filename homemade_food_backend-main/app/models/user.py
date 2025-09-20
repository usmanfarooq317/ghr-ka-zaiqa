from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

# Enums
class UserRole(str, Enum):
    CUSTOMER = "customer"
    CHEF = "chef"
    ADMIN = "admin"

class OrderStatus(str, Enum):
    POSTED = "posted"
    ACCEPTED = "accepted"
    IN_PROGRESS = "in_progress"
    DELIVERED = "delivered"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class BidStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"

class PaymentStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"

class PaymentMethod(str, Enum):
    COD = "cod"
    ONLINE = "online"

# User Models
class UserBase(BaseModel):
    email: str
    role: UserRole

class UserCreate(UserBase):
    password: str
    name: str
    phone: str
    address: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(UserBase):
    id: str
    name: str
    phone: str
    address: Optional[str] = None
    chef_credit: Optional[str] = "0"
    max_credit_bal_for_chef: Optional[str] = "5000"

    class Config:
        from_attributes = True

# Chef Models
class BankDetails(BaseModel):
    account_number: str
    bank_name: str

class ChefProfileCreate(BaseModel):
    categories: List[str]
    portfolio: str
    bank_details: BankDetails

class ChefProfileResponse(ChefProfileCreate):
    id: str
    user_id: str
    balance: float = 0
    rating: float = 0
    feedback_count: int = 0

    class Config:
        from_attributes = True

# Customer Order Models
class CustomerOrderCreate(BaseModel):
    food_name: str
    category: str
    quantity: int
    budget: float
    description: str
    delivery_time: datetime
    delivery_address: str
    is_post: Optional[bool] = True
    chef_id: Optional[str] = None
    chef_ids: Optional[List[str]] = []

class CustomerOrderResponse(CustomerOrderCreate):   
    id: str
    customer_id: str
    status: OrderStatus
    created_at: datetime

    class Config:
        from_attributes = True

# Bid Models
class BidCreate(BaseModel):
    order_id: str
    amount: float
    message: Optional[str] = None
    chef_id: str



class BidResponse(BidCreate):
    id: str
    chef_id: str
    status: BidStatus
    created_at: datetime

    class Config:
        from_attributes = True

# Order Models
class OrderCreate(BaseModel):
    order_request_id: str
    bid_id: str

# Add these to your user.py models file

class ConversationCreate(BaseModel):
    order_id: str
    message: str
    sender_role: str



class OrderResponse(BaseModel):
    id: str
    food_name: str
    category: str
    quantity: int
    budget: float
    description: str
    delivery_time: datetime
    delivery_address: str
    customer_id: str
    status: str
    created_at: datetime
    payment_method: Optional[str] = None
    payment_status: Optional[str] = None
    chef_id: Optional[str] = None
    order_request_id: Optional[str] = None
    bid_id: Optional[str] = None
    amount: Optional[float] = None
    admin_percentage: Optional[float] = None
    admin_amount: Optional[float] = None
    chef_amount: Optional[float] = None


    class Config:
        from_attributes = True

# Feedback Models
class FeedbackCreate(BaseModel):
    order_id: str
    chef_rating: Optional[int] = None
    chef_feedback: Optional[str] = None
    customer_rating: Optional[int] = None
    customer_feedback: Optional[str] = None

class FeedbackResponse(FeedbackCreate):
    id: str
    customer_id: str
    chef_id: str
    created_at: datetime

    class Config:
        from_attributes = True

# Admin Models
class AdminSettingsUpdate(BaseModel):
    commission_percentage: Optional[float] = None
    max_chef_balance: Optional[float] = None

class AdminSettingsResponse(BaseModel):
    commission_percentage: float
    max_chef_balance: float
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Order Update Models
class OrderStatusUpdate(BaseModel):
    status: OrderStatus

class OrderPaymentUpdate(BaseModel):
    payment_status: PaymentStatus
    payment_method: PaymentMethod

from typing import Literal

class ConversationMessage(BaseModel):
    order_id: str
    sender_role: Literal["customer", "chef"]
    message: str
    created_at: datetime = Field(default_factory=datetime.now)

# class ConversationResponse(ConversationMessage):
#     id: str

class ConversationResponse(ConversationMessage):
    id: str
    order_id: str
    sender_id: str

    class Config:
        from_attributes = True

from typing import Optional, Dict
class CompleteOrderRequest(BaseModel):
    order_id: str
    email: str
    payment_info: Optional[str] = None
    chef_id: Optional[str] = None
    budget: Optional[float] = None