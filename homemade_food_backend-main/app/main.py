
from fastapi import FastAPI
from routes import customer, chef, admin
from fastapi.middleware.cors import CORSMiddleware
from db.database import initialize_db
import asyncio

app = FastAPI(title="HomeChef API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all routers
app.include_router(customer.router, prefix="/customer", tags=["Customer"])
app.include_router(chef.router, prefix="/chef", tags=["Chef"])
app.include_router(admin.router, prefix="/admin", tags=["Admin"])

@app.get("/")
async def root():
    return {"message": "Welcome to HomeChef API"}

@app.on_event("startup")
async def startup_db_client():
    # Initialize the database with default admin settings and admin user
    await initialize_db()
    print("Database initialized successfully!")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", port=5050, reload=True)