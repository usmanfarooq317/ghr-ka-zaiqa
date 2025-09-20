from fastapi import APIRouter, HTTPException, Depends, Body
from db.database import users_collection, chef_profiles_collection, customer_orders_collection, bids_collection, orders_collection, feedbacks_collection, admin_settings_collection, conversations_collection
from models.user import CompleteOrderRequest, UserCreate, UserLogin, UserResponse, CustomerOrderCreate, CustomerOrderResponse, BidResponse, OrderResponse, FeedbackCreate, FeedbackResponse, OrderStatus, BidStatus, PaymentStatus, PaymentMethod, ConversationResponse, BidCreate
from typing import List
from datetime import datetime
from bson import ObjectId
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Body
from db.database import users_collection, chef_profiles_collection, customer_orders_collection, bids_collection, orders_collection, feedbacks_collection, admin_settings_collection, conversations_collection
from models.user import UserCreate, UserLogin, UserResponse, CustomerOrderCreate, CustomerOrderResponse, BidResponse, OrderResponse, FeedbackCreate, FeedbackResponse, OrderStatus, BidStatus, PaymentStatus, PaymentMethod, ConversationResponse
from datetime import datetime
from bson import ObjectId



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

# Customer signup
@router.post("/signup", response_model=UserResponse)
async def customer_signup(user: UserCreate):
    # Check if email already exists
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Set role as customer
    user_dict = user.dict()
    user_dict["role"] = "customer"
    user_dict["created_at"] = datetime.now()
    
    # Insert user to database
    result = await users_collection.insert_one(user_dict)
    
    # Get created user
    created_user = await users_collection.find_one({"_id": result.inserted_id})
    return convert_object_id(created_user)

# Customer login
@router.post("/login", response_model=UserResponse)
async def customer_login(user_data: UserLogin):
    user = await users_collection.find_one({"email": user_data.email, "password": user_data.password, "role": "customer"})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return convert_object_id(user)

# Create food order / post
@router.post("/post", response_model=CustomerOrderResponse)
async def create_order(order: CustomerOrderCreate, email: str = Body(...)):
    user = await get_current_user(email)
    
    if user["role"] != "customer":
        raise HTTPException(status_code=403, detail="Only customers can create orders")
    
    order_dict = order.dict()
    order_dict["customer_id"] = user["id"]
    order_dict["status"] = "posted"
    order_dict["created_at"] = datetime.now()
    
    result = await customer_orders_collection.insert_one(order_dict)
    created_order = await customer_orders_collection.find_one({"_id": result.inserted_id})
    
    return convert_object_id(created_order)

# Get customer orders
@router.get("/post", response_model=List[CustomerOrderResponse])
async def get_customer_orders(email: str , is_post: Optional[bool] = True):
    user = await get_current_user(email)
    
    if user["role"] != "customer" and user["role"] != "chef":
        raise HTTPException(status_code=403, detail="you can not view the orders")
    
    if user["role"] == "customer":
        cursor = customer_orders_collection.find({
            "customer_id": user["id"],
            "is_post": is_post
        })
    if user["role"] == "chef":
        if is_post:
            cursor = customer_orders_collection.find({
                # "chef_ids": user["id"],
                "is_post": is_post
            })
        else:
            cursor = customer_orders_collection.find({
                "chef_id": user["id"],
                "is_post": is_post
            })
    
    orders = []
    async for order in cursor:
        orders.append(convert_object_id(order))
    
    return orders


# Get bids for a specific order
@router.get("/post/{order_id}/bids", response_model=List[BidResponse])
async def get_order_bids(order_id: str, email: str):
    user = await get_current_user(email)
    
    if user["role"] != "customer":
        raise HTTPException(status_code=403, detail="Only customers can view bids")
    
    # Check if order belongs to the customer
    order = await customer_orders_collection.find_one({"_id": ObjectId(order_id)})
    if not order or str(order["customer_id"]) != user["id"]:
        raise HTTPException(status_code=404, detail="Order not found")
    
    cursor = bids_collection.find({"order_id": order_id})
    bids = []
    async for bid in cursor:
        # Get chef name
        chef = await users_collection.find_one({"_id": ObjectId(bid["chef_id"])})
        bid_data = convert_object_id(bid)
        if chef:
            bid_data["chef_name"] = chef["name"]
        bids.append(bid_data)
    
    return bids



@router.post("/post/complete", response_model=OrderResponse)
async def complete_order(payload: CompleteOrderRequest):
    user = await get_current_user(payload.email)

    if user["role"] != "customer":
        raise HTTPException(status_code=403, detail="Only customers can complete orders")

    order = await customer_orders_collection.find_one({"_id": ObjectId(payload.order_id)})
    if not order or str(order["customer_id"]) != user["id"]:
        raise HTTPException(status_code=404, detail="Order not found")

    # if order["status"] != "delivered":
    #     raise HTTPException(status_code=400, detail="Order is not delivered yet")

    update_data = {
        "status": "accepted",
        "payment_status": "pending",
        # "payment_method": payload.payment_info.get("method", "cod")
    }

    if payload.chef_id:
        update_data["chef_id"] = payload.chef_id
    if payload.budget is not None:
        update_data["budget"] = payload.budget # type: ignore

    
    # update chef's credit balance
    settings = await admin_settings_collection.find_one({})
    chef = await users_collection.find_one({"_id": ObjectId(payload.chef_id)})
    print(settings)
    print(settings['commission_percentage'])

    if chef:
        current_credit = float(chef.get("chef_credit", 0))
        
        admin_share = settings['commission_percentage']
        percent = payload.budget * admin_share / 100
        new_credit = current_credit + percent
        
        update = {
            "$set": {
                "chef_credit": str(new_credit)
            }
        }
        
        result = await users_collection.update_one({"_id": ObjectId(payload.chef_id)}, update)
        
        if result.modified_count == 1:
            print("Chef's chef_credit updated successfully.")
        else:
            print("No changes made to the chef's chef_credit.")

    
    update_data["is_post"] = False # type: ignore

    await customer_orders_collection.update_one(
        {"_id": ObjectId(payload.order_id)},
        {"$set": update_data}
    )

    await customer_orders_collection.update_one(
        {"_id": ObjectId(order["_id"])},
        {"$set": {"status": "accepted"}}
    )

    updated_order = await customer_orders_collection.find_one({"_id": ObjectId(payload.order_id)})
    return convert_object_id(updated_order)




@router.get("/order/{order_id}/bids")
async def get_order_bids(
    order_id: str, 
    email: str,
    message: Optional[str] = None,
    sender_role: Optional[str] = None
):
    user = await get_current_user(email)

    

    if user["role"] != sender_role:
        conversation_cursor = conversations_collection.find({
        "order_id": order_id
        }).sort("created_at", 1)
        conversations = []
        async for msg in conversation_cursor:
            # Get sender name
            sender = await users_collection.find_one({"_id": ObjectId(msg["sender_id"])})
            msg_data = convert_object_id(msg)
            if sender:
                msg_data["sender_name"] = sender["name"]
            conversations.append(msg_data)
        
        # Return both bids and conversations
        return {
            "bids": [],
            "conversations": conversations
        }

    if user["role"] == "chef":
        
            await customer_orders_collection.update_one(
                {
                    "_id": ObjectId(order_id),
                    "chef_ids": {"$ne": user["id"]}  # Only if not already in list
                },
                {
                    "$push": {"chef_ids": user["id"]}  # Add to array
                }
            )
    
    
    # Check if order belongs to the customer
    order = await customer_orders_collection.find_one({"_id": ObjectId(order_id)})
    print(user)
    print(order)
    # is_customer =  not order or (str(order["customer_id"]) != user["id"] and user["role"] != "customer")
    is_customer = order and (str(order["customer_id"]) == user["id"] and user["role"] == "customer")
    is_chef = order and user["role"] == "chef" and user["id"] in order.get("chef_ids", [])
    # is_chef =  order and (str(order["chef_id"]) == user["id"] and user["role"] == "chef")
        # raise HTTPException(status_code=404, detail="Order not found")
    print(f" is_customer: {is_customer}, is_chef: {is_chef}")
    if not is_customer and not is_chef:
        raise HTTPException(status_code=404, detail="Order not found")
    
    
    # If message and sender_role are provided, save the conversation
    if message and sender_role:
        msg_data = {
            "order_id": order_id,
            "sender_id": user["id"],
            "sender_role": sender_role,
            "message": message,
            "created_at": datetime.now()
        }
        await conversations_collection.insert_one(msg_data)
    
    # Get bids for the order
    cursor = bids_collection.find({"order_id": order_id})
    bids = []
    async for bid in cursor:
        # Get chef name
        chef = await users_collection.find_one({"_id": ObjectId(bid["chef_ids"])})
        bid_data = convert_object_id(bid)
        if chef:
            bid_data["chef_name"] = chef["name"]
        bids.append(bid_data)
        
    
    # Get all conversations for this order
    conversation_cursor = conversations_collection.find({
        "order_id": order_id
    }).sort("created_at", 1)
    
    conversations = []
    async for msg in conversation_cursor:
        # Get sender name
        sender = await users_collection.find_one({"_id": ObjectId(msg["sender_id"])})
        msg_data = convert_object_id(msg)
        if sender:
            msg_data["sender_name"] = sender["name"]
        conversations.append(msg_data)
    
    # Return both bids and conversations
    return {
        "bids": bids,
        "conversations": conversations
    }
