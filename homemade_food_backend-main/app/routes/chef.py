from fastapi import APIRouter, HTTPException, Depends, Body
from db.database import users_collection, chef_profiles_collection, customer_orders_collection, bids_collection, orders_collection, feedbacks_collection, admin_settings_collection
from models.user import UserCreate, UserLogin, UserResponse, ChefProfileCreate, ChefProfileResponse, CustomerOrderResponse, BidCreate, BidResponse, OrderResponse, FeedbackCreate, FeedbackResponse, OrderStatus, BidStatus, PaymentStatus, PaymentMethod
from typing import List
from datetime import datetime
from bson import ObjectId
# from typing import null

router = APIRouter()

# Helper function to convert ObjectId to string
def convert_object_id(item):
    item["id"] = str(item.pop("_id"))
    return item

# Auth functions - simple and without token
async def get_current_user(email: str):
    user = await users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return convert_object_id(user)

# Chef signup
@router.post("/signup", response_model=UserResponse)
async def chef_signup(user: UserCreate):
    # Check if email already exists
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Set role as chef
    user_dict = user.dict()
    user_dict["role"] = "chef"
    user_dict["created_at"] = datetime.now()
    user_dict["chef_credit"] = "1000"
    user_dict["max_credit_bal_for_chef"] = "5000"
    
    # Insert user to database
    result = await users_collection.insert_one(user_dict)
    
    # Get created user
    created_user = await users_collection.find_one({"_id": result.inserted_id})
    return convert_object_id(created_user)

# Chef login
@router.post("/login", response_model=UserResponse)
async def chef_login(user_data: UserLogin):
    user = await users_collection.find_one({"email": user_data.email, "password": user_data.password, "role": "chef"})
    if user.get('chef_credit') is None:
        user['chef_credit'] = 0
        user['max_credit_bal_for_chef'] = 5000
    # print(user)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return convert_object_id(user)

# Create chef profile
# @router.post("/profile", response_model=ChefProfileResponse)
# async def create_chef_profile(profile: ChefProfileCreate, email: str = Body(...)):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can create a profile")
    
#     # Check if profile already exists
#     existing_profile = await chef_profiles_collection.find_one({"user_id": user["id"]})
#     if existing_profile:
#         raise HTTPException(status_code=400, detail="Profile already exists")
    
#     profile_dict = profile.dict()
#     profile_dict["user_id"] = user["id"]
#     profile_dict["balance"] = 0.0
#     profile_dict["rating"] = 0.0
#     profile_dict["feedback_count"] = 0
    
#     result = await chef_profiles_collection.insert_one(profile_dict)
#     created_profile = await chef_profiles_collection.find_one({"_id": result.inserted_id})
    
#     return convert_object_id(created_profile)

# Get chef profile
# @router.get("/profile", response_model=ChefProfileResponse)
# async def get_chef_profile(email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can view their profile")
    
#     profile = await chef_profiles_collection.find_one({"user_id": user["id"]})
#     if not profile:
#         raise HTTPException(status_code=404, detail="Profile not found")
    
#     return convert_object_id(profile)

# # Update chef profile
# @router.put("/profile", response_model=ChefProfileResponse)
# async def update_chef_profile(profile_update: ChefProfileCreate, email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can update their profile")
    
#     profile = await chef_profiles_collection.find_one({"user_id": user["id"]})
#     if not profile:
#         raise HTTPException(status_code=404, detail="Profile not found")
    
#     # Update profile
#     update_data = profile_update.dict()
#     await chef_profiles_collection.update_one(
#         {"user_id": user["id"]},
#         {"$set": update_data}
#     )
    
#     updated_profile = await chef_profiles_collection.find_one({"user_id": user["id"]})
#     return convert_object_id(updated_profile)

# # Get available customer orders
# @router.get("/available-orders", response_model=List[CustomerOrderResponse])
# async def get_available_orders(email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can view available orders")
    
#     chef_profile = await chef_profiles_collection.find_one({"user_id": user["id"]})
#     if not chef_profile:
#         raise HTTPException(status_code=404, detail="Chef profile not found")
    
#     # Get admin settings for max balance
#     admin_settings = await admin_settings_collection.find_one({})
#     if not admin_settings:
#         raise HTTPException(status_code=500, detail="Admin settings not found")
    
#     # Check if chef has exceeded max balance
#     if chef_profile["balance"] >= admin_settings["max_chef_balance"]:
#         raise HTTPException(
#             status_code=400, 
#             detail=f"You have reached the maximum balance limit of {admin_settings['max_chef_balance']}. Please settle your account with admin."
#         )
    
#     # Get orders that match chef's categories and are still in posted status
#     chef_categories = chef_profile["categories"]
#     cursor = customer_orders_collection.find({
#         "category": {"$in": chef_categories},
#         "status": "posted"
#     })
    
#     orders = []
#     async for order in cursor:
#         # Check if chef has already bid on this order
#         bid_exists = await bids_collection.find_one({
#             "order_id": str(order["_id"]),
#             "chef_id": user["id"]
#         })
        
#         if not bid_exists:
#             # Get customer details
#             customer = await users_collection.find_one({"_id": ObjectId(order["customer_id"])})
#             order_data = convert_object_id(order)
#             if customer:
#                 order_data["customer_name"] = customer["name"]
#             orders.append(order_data)
    
#     return orders

# # Place a bid on an order
# @router.post("/bid", response_model=BidResponse)
# async def place_bid(bid_data: BidCreate, email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can place bids")
    
#     chef_profile = await chef_profiles_collection.find_one({"user_id": user["id"]})
#     if not chef_profile:
#         raise HTTPException(status_code=404, detail="Chef profile not found")
    
#     # Get admin settings for max balance
#     admin_settings = await admin_settings_collection.find_one({})
#     if not admin_settings:
#         raise HTTPException(status_code=500, detail="Admin settings not found")
    
#     # Check if chef has exceeded max balance
#     if chef_profile["balance"] >= admin_settings["max_chef_balance"]:
#         raise HTTPException(
#             status_code=400, 
#             detail=f"You have reached the maximum balance limit of {admin_settings['max_chef_balance']}. Please settle your account with admin."
#         )
    
#     # Check if order exists and is still in posted status
#     order = await customer_orders_collection.find_one({"_id": ObjectId(bid_data.order_id)})
#     if not order or order["status"] != "posted":
#         raise HTTPException(status_code=404, detail="Order not found or not available for bidding")
    
#     # Check if chef has already bid on this order
#     existing_bid = await bids_collection.find_one({
#         "order_id": bid_data.order_id,
#         "chef_id": user["id"]
#     })
    
#     if existing_bid:
#         raise HTTPException(status_code=400, detail="You have already placed a bid on this order")
    
#     # Create bid
#     bid_dict = bid_data.dict()
#     bid_dict["chef_id"] = user["id"]
#     bid_dict["status"] = "pending"
#     bid_dict["created_at"] = datetime.now()
    
#     result = await bids_collection.insert_one(bid_dict)
#     created_bid = await bids_collection.find_one({"_id": result.inserted_id})
    
#     return convert_object_id(created_bid)

# # Get my bids
# @router.get("/my-bids", response_model=List[BidResponse])
# async def get_my_bids(email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can view their bids")
    
#     cursor = bids_collection.find({"chef_id": user["id"]})
#     bids = []
#     async for bid in cursor:
#         bid_data = convert_object_id(bid)
        
#         # Get order details
#         order = await customer_orders_collection.find_one({"_id": ObjectId(bid["order_id"])})
#         if order:
#             bid_data["order"] = {
#                 "food_name": order["food_name"],
#                 "category": order["category"],
#                 "quantity": order["quantity"],
#                 "delivery_time": order["delivery_time"]
#             }
            
#             # Get customer details
#             customer = await users_collection.find_one({"_id": ObjectId(order["customer_id"])})
#             if customer:
#                 bid_data["customer_name"] = customer["name"]
        
#         bids.append(bid_data)
    
#     return bids

# # Get active orders
# @router.get("/active-orders", response_model=List[OrderResponse])
# async def get_chef_active_orders(email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can view their active orders")
    
#     cursor = orders_collection.find({
#         "chef_id": user["id"],
#         "status": {"$in": ["accepted", "in_progress"]}
#     })
    
#     orders = []
#     async for order in cursor:
#         order_data = convert_object_id(order)
        
#         # Get customer details
#         customer = await users_collection.find_one({"_id": ObjectId(order["customer_id"])})
#         if customer:
#             order_data["customer_name"] = customer["name"]
#             order_data["customer_phone"] = customer["phone"]
        
#         # Get original order request
#         order_request = await customer_orders_collection.find_one({"_id": ObjectId(order["order_request_id"])})
#         if order_request:
#             order_data["food_details"] = {
#                 "food_name": order_request["food_name"],
#                 "category": order_request["category"],
#                 "quantity": order_request["quantity"],
#                 "description": order_request["description"],
#                 "delivery_address": order_request["delivery_address"]
#             }
        
#         orders.append(order_data)
    
#     return orders

# Update order status
@router.put("/order/{order_id}/status", response_model=OrderResponse)
async def update_order_status(order_id: str, status_update: OrderStatus, email: str):
    user = await get_current_user(email)
    
    if user["role"] != "chef":
        raise HTTPException(status_code=403, detail="Only chefs can update order status")
    
    # Check if order exists and belongs to the chef
    order = await orders_collection.find_one({"_id": ObjectId(order_id), "chef_id": user["id"]})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Update order status
    await orders_collection.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"status": status_update}}
    )
    
    updated_order = await orders_collection.find_one({"_id": ObjectId(order_id)})
    return convert_object_id(updated_order)

# Mark order as delivered
# @router.post("/order/{order_id}/deliver", response_model=OrderResponse)
# async def mark_order_delivered(order_id: str, email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can mark orders as delivered")
    
#     # Check if order exists and belongs to the chef
#     order = await orders_collection.find_one({"_id": ObjectId(order_id), "chef_id": user["id"]})
#     if not order:
#         raise HTTPException(status_code=404, detail="Order not found")
    
#     # Check if order is in progress
#     if order["status"] != "in_progress":
#         raise HTTPException(status_code=400, detail="Order must be in progress to mark as delivered")
    
#     # Update order status
#     await orders_collection.update_one(
#         {"_id": ObjectId(order_id)},
#         {"$set": {"status": "delivered"}}
#     )
    
#     updated_order = await orders_collection.find_one({"_id": ObjectId(order_id)})
#     return convert_object_id(updated_order)

# # Get completed orders
# @router.get("/completed-orders", response_model=List[OrderResponse])
# async def get_completed_orders(email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can view their completed orders")
    
#     cursor = orders_collection.find({
#         "chef_id": user["id"],
#         "status": "completed"
#     })
    
#     orders = []
#     async for order in cursor:
#         order_data = convert_object_id(order)
        
#         # Get customer details
#         customer = await users_collection.find_one({"_id": ObjectId(order["customer_id"])})
#         if customer:
#             order_data["customer_name"] = customer["name"]
        
#         # Get feedback if exists
#         feedback = await feedbacks_collection.find_one({"order_id": order_data["id"]})
#         if feedback:
#             order_data["feedback"] = convert_object_id(feedback)
        
#         orders.append(order_data)
    
#     return orders

# # Rate customer after order completion
# @router.post("/rate-customer", response_model=FeedbackResponse)
# async def rate_customer(feedback_data: FeedbackCreate, email: str):
#     user = await get_current_user(email)
    
#     if user["role"] != "chef":
#         raise HTTPException(status_code=403, detail="Only chefs can rate customers")
    
#     # Check if order exists and belongs to the chef
#     order = await orders_collection.find_one({"_id": ObjectId(feedback_data.order_id), "chef_id": user["id"]})
#     if not order:
#         raise HTTPException(status_code=404, detail="Order not found")
    
#     # Check if order is completed
#     if order["status"] != "completed":
#         raise HTTPException(status_code=400, detail="Can only rate customers for completed orders")
    
#     # Check if feedback already exists
#     existing_feedback = await feedbacks_collection.find_one({"order_id": feedback_data.order_id})
#     if not existing_feedback:
#         # Create new feedback
#         feedback_dict = feedback_data.dict()
#         feedback_dict["chef_id"] = user["id"]
#         feedback_dict["customer_id"] = order["customer_id"]
#         feedback_dict["created_at"] = datetime.now()
        
#         result = await feedbacks_collection.insert_one(feedback_dict)
#         created_feedback = await feedbacks_collection.find_one({"_id": result.inserted_id})
#         return convert_object_id(created_feedback)
#     else:
#         # Update existing feedback with chef's rating
#         update_data = {}
#         if feedback_data.customer_rating is not None:
#             update_data["customer_rating"] = feedback_data.customer_rating
#         if feedback_data.customer_feedback is not None:
#             update_data["customer_feedback"] = feedback_data.customer_feedback
        
#         await feedbacks_collection.update_one(
#             {"_id": existing_feedback["_id"]},
#             {"$set": update_data}
#         )
        
#         updated_feedback = await feedbacks_collection.find_one({"_id": existing_feedback["_id"]})
#         return convert_object_id(updated_feedback)

# Get chef balance
@router.get("/balance")
async def get_chef_balance(email: str):
    user = await get_current_user(email)
    
    if user["role"] != "chef":
        raise HTTPException(status_code=403, detail="Only chefs can view their balance")
    
    chef_profile = await chef_profiles_collection.find_one({"user_id": user["id"]})
    if not chef_profile:
        raise HTTPException(status_code=404, detail="Chef profile not found")
    
    return {
        "balance": chef_profile["balance"],
        "currency": "USD"
    }

# Pay balance to admin
@router.post("/pay-balance")
async def pay_balance(payment_amount: float, email: str):
    user = await get_current_user(email)
    
    if user["role"] != "chef":
        raise HTTPException(status_code=403, detail="Only chefs can pay balances")
    
    chef_profile = await chef_profiles_collection.find_one({"user_id": user["id"]})
    if not chef_profile:
        raise HTTPException(status_code=404, detail="Chef profile not found")
    
    if payment_amount <= 0:
        raise HTTPException(status_code=400, detail="Payment amount must be greater than zero")
    
    if payment_amount > chef_profile["balance"]:
        raise HTTPException(status_code=400, detail="Payment amount exceeds your balance")
    
    # Update chef's balance
    new_balance = chef_profile["balance"] - payment_amount
    await chef_profiles_collection.update_one(
        {"_id": chef_profile["_id"]},
        {"$set": {"balance": new_balance}}
    )
    
    return {
        "success": True,
        "paid_amount": payment_amount,
        "new_balance": new_balance,
        "currency": "USD"
    }