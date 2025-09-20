import os
import motor.motor_asyncio
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get MongoDB connection details from environment variables
MONGODB_URL = os.getenv("MONGODB_URL", "")
DATABASE_NAME = os.getenv("DATABASE_NAME", "")

# Create MongoDB client
client = motor.motor_asyncio.AsyncIOMotorClient(MONGODB_URL)
database = client[DATABASE_NAME]
# admins_collection = db["admins"]

# Collections
users_collection = database.users
chef_profiles_collection = database.chef_profiles
conversations_collection = database.conversations
customer_orders_collection = database.customer_orders
bids_collection = database.bids
orders_collection = database.orders
feedbacks_collection = database.feedbacks
admin_settings_collection = database.admin_settings
admins_collection = database.admins


# Create initial admin settings if not exists
async def initialize_db():
    # Check if admin settings exist
    settings = await admin_settings_collection.find_one({})
    if not settings:
        # Create default admin settings
        await admin_settings_collection.insert_one({
            "commission_percentage": 10.0,  # 10% commission
            "max_chef_balance": 5000.0,  # Chef must pay admin after reaching 5000
        })
        print("Created default admin settings")
    
    # Check if admin user exists
    admin = await users_collection.find_one({"role": "admin"})
    if not admin:
        # Create default admin user
        await users_collection.insert_one({
            "email": "admin@gmail.com",
            "password": "admin123",  # In a real app, this should be hashed
            "role": "admin",
            "name": "Admin",
            "phone": "1234567890",
            "address": "HomeChef HQ",
        })
        print("Created default admin user")