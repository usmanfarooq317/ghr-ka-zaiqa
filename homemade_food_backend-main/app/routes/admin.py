from fastapi import APIRouter, HTTPException, Body
from db.database import (
    users_collection,
    chef_profiles_collection,
    orders_collection,
    admin_settings_collection,
    admins_collection,
)
from models.user import (
    AdminSettingsUpdate,
    AdminSettingsResponse,
    ChefProfileResponse,
    OrderResponse,
    OrderStatus,
    PaymentStatus
)
from typing import List
from bson import ObjectId
from datetime import datetime

router = APIRouter()

# Helper function to convert ObjectId to string
def convert_object_id(item):
    if "_id" in item:
        item["id"] = str(item.pop("_id"))
    return item

# Verify admin user
async def verify_admin(email: str):
    # admin = await admin_settings_collection.find_one({"email": email})
    admin = await users_collection.find_one({"email": email, "role": "admin"})
    if not admin:
        raise HTTPException(status_code=403, detail="Not authorized as admin")
    return admin

# @router.post("/setup-admin")
# async def setup_admin_email(email: str = Body(...)):
#     existing = await admins_collection.find_one({"email": email})
#     if existing:
#         return {"message": "Admin already exists"}
    
#     await admins_collection.insert_one({"email": email})
#     return {"message": f"Admin {email} added successfully"}

# Get admin settings
@router.get("/settings", response_model=AdminSettingsResponse)
async def get_admin_settings(email: str):
    await verify_admin(email)
    settings = await admin_settings_collection.find_one({})
    if not settings:
        # Create default settings if none exist
        default_settings = {
            "max_credit_bal_for_chef": 5000.0,
            "admin_service_charges_inpercent": 10.0,
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        await admin_settings_collection.insert_one(default_settings)
        settings = await admin_settings_collection.find_one({})
    return convert_object_id(settings)

# Update admin settings
@router.put("/settings", response_model=AdminSettingsResponse)
async def update_admin_settings(settings: AdminSettingsUpdate, email: str = Body(...)):
    await verify_admin(email)
    existing_settings = await admin_settings_collection.find_one({})
    
    update_data = settings.dict(exclude_unset=True)
    update_data["updated_at"] = datetime.now()
    
    if existing_settings:
        await admin_settings_collection.update_one(
            {"_id": existing_settings["_id"]},
            {"$set": update_data}
        )
    else:
        update_data["created_at"] = datetime.now()
        await admin_settings_collection.insert_one(update_data)
    
    updated_settings = await admin_settings_collection.find_one({})
    return convert_object_id(updated_settings)

# Get all chefs with credit info and warnings
@router.get("/chefs", response_model=List[ChefProfileResponse])
async def get_all_chefs_with_credits(email: str):
    await verify_admin(email)
    
    # Get admin settings for credit limit
    settings = await admin_settings_collection.find_one({})
    max_credit_limit = settings.get("max_credit_bal_for_chef", 5000.0) if settings else 5000.0
    
    chefs = []
    async for chef in chef_profiles_collection.find():
        chef = convert_object_id(chef)
        
        # Get user details
        user = await users_collection.find_one({"_id": ObjectId(chef["user_id"])})
        if user:
            chef["chef_name"] = user.get("name", "")
            chef["chef_email"] = user["email"]
            chef["chef_phone"] = user.get("phone", "")
        
        # Add credit info and warning
        chef_credit = chef.get("chef_credit", 0.0)
        chef["credit_limit_exceeded"] = chef_credit > max_credit_limit
        chef["credit_warning"] = chef_credit > (max_credit_limit * 0.8)  # Warning at 80%
        chef["max_credit_limit"] = max_credit_limit
        
        chefs.append(chef)
    
    return chefs

# Reset chef credit balance
@router.post("/chefs/{chef_id}/reset-credit")
async def reset_chef_credit(chef_id: str, email: str = Body(...)):
    await verify_admin(email)
    
    result = await chef_profiles_collection.update_one(
        {"_id": ObjectId(chef_id)},
        {"$set": {"chef_credit": 0.0, "credit_reset_at": datetime.now()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Chef not found")
    
    return {"message": "Chef credit reset to 0 successfully"}



# Complete order and add credit to chef (Close Deal)
@router.post("/orders/{order_id}/complete-deal")
async def complete_deal_and_add_credit(order_id: str, email: str = Body(...)):
    await verify_admin(email)
    
    # Get order details
    order = await orders_collection.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.get("status") == OrderStatus.COMPLETED:
        raise HTTPException(status_code=400, detail="Order already completed")
    
    # Get admin settings for service charge
    settings = await admin_settings_collection.find_one({})
    if not settings:
        raise HTTPException(status_code=404, detail="Admin settings not configured")
    
    service_charge_percent = settings.get("admin_service_charges_inpercent", 10.0)
    order_budget = order.get("total_amount", 0.0)
    
    # Calculate chef credit addition
    credit_to_add = order_budget * (service_charge_percent / 100)
    
    # Update order status to completed
    await orders_collection.update_one(
        {"_id": ObjectId(order_id)},
        {
            "$set": {
                "status": OrderStatus.COMPLETED,
                "completed_at": datetime.now(),
                "credit_added_to_chef": credit_to_add
            }
        }
    )
    
    # Add credit to chef
    chef_id = order["chef_id"]
    chef_update_result = await chef_profiles_collection.update_one(
        {"_id": ObjectId(chef_id)},
        {
            "$inc": {"chef_credit": credit_to_add},
            "$set": {"last_credit_update": datetime.now()}
        }
    )
    
    if chef_update_result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Chef not found")
    
    # Check if chef exceeded credit limit
    chef = await chef_profiles_collection.find_one({"_id": ObjectId(chef_id)})
    max_credit_limit = settings.get("max_credit_bal_for_chef", 5000.0)
    new_credit_balance = chef.get("chef_credit", 0.0)
    
    response = {
        "message": "Deal completed successfully",
        "order_id": order_id,
        "credit_added": credit_to_add,
        "chef_new_credit_balance": new_credit_balance,
        "service_charge_percent": service_charge_percent
    }
    
    # Add warning if credit limit exceeded
    if new_credit_balance > max_credit_limit:
        response["warning"] = f"Chef credit limit exceeded! Current: {new_credit_balance}, Limit: {max_credit_limit}"
        response["credit_limit_exceeded"] = True
    elif new_credit_balance > (max_credit_limit * 0.8):
        response["warning"] = f"Chef approaching credit limit! Current: {new_credit_balance}, Limit: {max_credit_limit}"
        response["credit_warning"] = True
    
    return response

# Get orders with completion status
@router.get("/orders", response_model=List[OrderResponse])
async def get_all_orders_with_completion_info(email: str):
    await verify_admin(email)
    orders = []
    
    async for order in orders_collection.find():
        order = convert_object_id(order)
        
        # Add customer details
        customer = await users_collection.find_one({"_id": ObjectId(order["customer_id"])})
        if customer:
            order["customer_name"] = customer.get("name", "")
            order["customer_phone"] = customer.get("phone", "")
        
        # Add chef details
        chef = await users_collection.find_one({"_id": ObjectId(order["chef_id"])})
        if chef:
            order["chef_name"] = chef.get("name", "")
        
        # Add completion and credit info
        order["can_complete_deal"] = order.get("status") != OrderStatus.COMPLETED
        order["credit_added_to_chef"] = order.get("credit_added_to_chef", 0.0)
        
        orders.append(order)
    
    return orders

# Get chefs with credit limit warnings
@router.get("/chefs/credit-warnings")
async def get_chefs_with_credit_warnings(email: str):
    await verify_admin(email)
    
    # Get admin settings
    settings = await admin_settings_collection.find_one({})
    max_credit_limit = settings.get("max_credit_bal_for_chef", 5000.0) if settings else 5000.0
    
    warning_chefs = []
    exceeded_chefs = []
    
    async for chef in chef_profiles_collection.find():
        chef_credit = chef.get("chef_credit", 0.0)
        
        if chef_credit > max_credit_limit:
            # Get chef name
            user = await users_collection.find_one({"_id": ObjectId(chef["user_id"])})
            chef_info = {
                "chef_id": str(chef["_id"]),
                "chef_name": user.get("name", "") if user else "",
                "chef_email": user.get("email", "") if user else "",
                "current_credit": chef_credit,
                "max_credit_limit": max_credit_limit,
                "excess_amount": chef_credit - max_credit_limit
            }
            exceeded_chefs.append(chef_info)
        elif chef_credit > (max_credit_limit * 0.8):
            # Get chef name
            user = await users_collection.find_one({"_id": ObjectId(chef["user_id"])})
            chef_info = {
                "chef_id": str(chef["_id"]),
                "chef_name": user.get("name", "") if user else "",
                "chef_email": user.get("email", "") if user else "",
                "current_credit": chef_credit,
                "max_credit_limit": max_credit_limit,
                "warning_threshold": max_credit_limit * 0.8
            }
            warning_chefs.append(chef_info)
    
    return {
        "credit_limit_exceeded": exceeded_chefs,
        "credit_warnings": warning_chefs,
        "max_credit_limit": max_credit_limit,
        "total_exceeded": len(exceeded_chefs),
        "total_warnings": len(warning_chefs)
    }






















