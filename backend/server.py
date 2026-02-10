from fastapi import FastAPI, APIRouter, Depends, HTTPException, status
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from typing import List
from contextlib import asynccontextmanager

from database import init_database, get_db
from auth import (
    generate_otp, send_otp_email, store_otp, verify_otp,
    get_user_by_email, create_access_token, get_current_user
)
from models import (
    SendOTPRequest, VerifyOTPRequest, TokenResponse, UserResponse,
    MobileStockCreate, AccessoriesStockCreate, TVStockCreate,
    MobileSellCreate, MobileExchangeDetailsCreate,
    CustomerRepairServiceCreate, RepairedPartsCreate,
    ExpenseDetailsCreate, CustomerEnquiryCreate, ReturnProductCreate
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Lifespan context manager for startup/shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Initializing database...")
    await init_database()
    logger.info("Database initialized successfully")
    yield
    # Shutdown
    logger.info("Shutting down application")

# Create the main app
app = FastAPI(lifespan=lifespan, title="Tulsi Mobile Shop API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/send-otp")
async def send_otp(request: SendOTPRequest):
    """Send OTP to user email (mock)"""
    # Check if user exists
    user = await get_user_by_email(request.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found. Only registered users can login."
        )
    
    if not user["is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )
    
    # Generate and send OTP
    otp = generate_otp()
    await send_otp_email(request.email, otp)
    await store_otp(request.email, otp)
    
    # DEV MODE: Return OTP in response for testing
    return {
        "message": "OTP sent successfully",
        "email": request.email,
        "dev_otp": otp  # Only for development - remove in production
    }

@api_router.post("/auth/verify-otp", response_model=TokenResponse)
async def verify_otp_endpoint(request: VerifyOTPRequest):
    """Verify OTP and return JWT token"""
    # Verify OTP
    is_valid = await verify_otp(request.email, request.otp)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired OTP"
        )
    
    # Get user
    user = await get_user_by_email(request.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Create access token
    access_token = create_access_token({"user_id": user["user_id"]})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@api_router.get("/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return current_user

@api_router.post("/auth/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    """Logout user"""
    return {"message": "Logged out successfully"}

# ==================== MOBILE STOCK ENDPOINTS ====================

@api_router.post("/mobile-stock")
async def create_mobile_stock(
    stock: MobileStockCreate,
    current_user: dict = Depends(get_current_user)
):
    """Add new mobile stock"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """INSERT INTO mobile_stock (
                phone_type, serial_number, brand, model, ram, rom,
                quantity, purchase_price, mop, description,
                distributor_name, distributor_number, distributor_address,
                added_by_user_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                stock.phone_type, stock.serial_number, stock.brand, stock.model,
                stock.ram, stock.rom, stock.quantity, stock.purchase_price,
                stock.mop, stock.description, stock.distributor_name,
                stock.distributor_number, stock.distributor_address,
                current_user["user_id"]
            )
        )
        await db.commit()
        return {"message": "Mobile stock added successfully", "stock_id": cursor.lastrowid}
    except Exception as e:
        logger.error(f"Error adding mobile stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.get("/mobile-stock")
async def get_mobile_stock(current_user: dict = Depends(get_current_user)):
    """Get all mobile stock"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT stock_id, current_datetime, phone_type, serial_number,
                      brand, model, ram, rom, quantity, purchase_price, mop,
                      description, distributor_name
               FROM mobile_stock 
               WHERE quantity > 0
               ORDER BY current_datetime DESC"""
        )
        rows = await cursor.fetchall()
        stocks = []
        for row in rows:
            stocks.append({
                "stock_id": row[0],
                "current_datetime": row[1],
                "phone_type": row[2],
                "serial_number": row[3],
                "brand": row[4],
                "model": row[5],
                "ram": row[6],
                "rom": row[7],
                "quantity": row[8],
                "purchase_price": row[9],
                "mop": row[10],
                "description": row[11],
                "distributor_name": row[12]
            })
        return {"stocks": stocks, "total": len(stocks)}
    finally:
        await db.close()

@api_router.get("/mobile-stock/{stock_id}")
async def get_mobile_stock_by_id(
    stock_id: int,
    current_user: dict = Depends(get_current_user)
):
    """Get mobile stock by ID"""
    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT * FROM mobile_stock WHERE stock_id = ?",
            (stock_id,)
        )
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Stock not found")
        
        return dict(row)
    finally:
        await db.close()

@api_router.put("/mobile-stock/{stock_id}")
async def update_mobile_stock(
    stock_id: int,
    stock: MobileStockCreate,
    current_user: dict = Depends(get_current_user)
):
    """Update mobile stock"""
    db = await get_db()
    try:
        await db.execute(
            """UPDATE mobile_stock SET
                phone_type = ?, serial_number = ?, brand = ?, model = ?,
                ram = ?, rom = ?, quantity = ?, purchase_price = ?,
                mop = ?, description = ?, distributor_name = ?,
                distributor_number = ?, distributor_address = ?
            WHERE stock_id = ?""",
            (
                stock.phone_type, stock.serial_number, stock.brand, stock.model,
                stock.ram, stock.rom, stock.quantity, stock.purchase_price,
                stock.mop, stock.description, stock.distributor_name,
                stock.distributor_number, stock.distributor_address, stock_id
            )
        )
        await db.commit()
        return {"message": "Stock updated successfully"}
    except Exception as e:
        logger.error(f"Error updating stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.delete("/mobile-stock/{stock_id}")
async def delete_mobile_stock(
    stock_id: int,
    current_user: dict = Depends(get_current_user)
):
    """Delete mobile stock"""
    db = await get_db()
    try:
        await db.execute("DELETE FROM mobile_stock WHERE stock_id = ?", (stock_id,))
        await db.commit()
        return {"message": "Stock deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

# ==================== ACCESSORIES STOCK ENDPOINTS ====================

@api_router.post("/accessories-stock")
async def create_accessories_stock(
    stock: AccessoriesStockCreate,
    current_user: dict = Depends(get_current_user)
):
    """Add new accessories stock"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """INSERT INTO accessories_stock (
                serial_number, type, brand, model, quantity, purchase_price,
                description, distributor_name, distributor_number,
                distributor_address, added_by_user_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                stock.serial_number, stock.type, stock.brand, stock.model,
                stock.quantity, stock.purchase_price, stock.description,
                stock.distributor_name, stock.distributor_number,
                stock.distributor_address, current_user["user_id"]
            )
        )
        await db.commit()
        return {"message": "Accessories stock added successfully", "stock_id": cursor.lastrowid}
    except Exception as e:
        logger.error(f"Error adding accessories stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.get("/accessories-stock")
async def get_accessories_stock(current_user: dict = Depends(get_current_user)):
    """Get all accessories stock"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT stock_id, current_datetime, serial_number, type,
                      brand, model, quantity, purchase_price, description
               FROM accessories_stock 
               WHERE quantity > 0
               ORDER BY current_datetime DESC"""
        )
        rows = await cursor.fetchall()
        stocks = []
        for row in rows:
            stocks.append({
                "stock_id": row[0],
                "current_datetime": row[1],
                "serial_number": row[2],
                "type": row[3],
                "brand": row[4],
                "model": row[5],
                "quantity": row[6],
                "purchase_price": row[7],
                "description": row[8]
            })
        return {"stocks": stocks, "total": len(stocks)}
    finally:
        await db.close()

@api_router.get("/accessories-stock/{stock_id}")
async def get_accessories_stock_by_id(stock_id: int, current_user: dict = Depends(get_current_user)):
    """Get accessories stock by ID"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM accessories_stock WHERE stock_id = ?", (stock_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Stock not found")
        return dict(row)
    finally:
        await db.close()

@api_router.put("/accessories-stock/{stock_id}")
async def update_accessories_stock(stock_id: int, stock: AccessoriesStockCreate, current_user: dict = Depends(get_current_user)):
    """Update accessories stock"""
    db = await get_db()
    try:
        await db.execute(
            """UPDATE accessories_stock SET serial_number = ?, type = ?, brand = ?, model = ?,
               quantity = ?, purchase_price = ?, description = ?, distributor_name = ?,
               distributor_number = ?, distributor_address = ? WHERE stock_id = ?""",
            (stock.serial_number, stock.type, stock.brand, stock.model, stock.quantity,
             stock.purchase_price, stock.description, stock.distributor_name,
             stock.distributor_number, stock.distributor_address, stock_id)
        )
        await db.commit()
        return {"message": "Stock updated successfully"}
    except Exception as e:
        logger.error(f"Error updating stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.delete("/accessories-stock/{stock_id}")
async def delete_accessories_stock(stock_id: int, current_user: dict = Depends(get_current_user)):
    """Delete accessories stock"""
    db = await get_db()
    try:
        await db.execute("DELETE FROM accessories_stock WHERE stock_id = ?", (stock_id,))
        await db.commit()
        return {"message": "Stock deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

# ==================== TV STOCK ENDPOINTS ====================

@api_router.post("/tv-stock")
async def create_tv_stock(
    stock: TVStockCreate,
    current_user: dict = Depends(get_current_user)
):
    """Add new TV stock"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """INSERT INTO tv_stock (
                serial_number, display_size, resolution, quantity,
                purchase_price, mop, description, distributor_name,
                distributor_number, distributor_address, added_by_user_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                stock.serial_number, stock.display_size, stock.resolution,
                stock.quantity, stock.purchase_price, stock.mop,
                stock.description, stock.distributor_name,
                stock.distributor_number, stock.distributor_address,
                current_user["user_id"]
            )
        )
        await db.commit()
        return {"message": "TV stock added successfully", "stock_id": cursor.lastrowid}
    except Exception as e:
        logger.error(f"Error adding TV stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.get("/tv-stock")
async def get_tv_stock(current_user: dict = Depends(get_current_user)):
    """Get all TV stock"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT stock_id, current_datetime, serial_number, display_size,
                      resolution, quantity, purchase_price, mop, description
               FROM tv_stock 
               WHERE quantity > 0
               ORDER BY current_datetime DESC"""
        )
        rows = await cursor.fetchall()
        stocks = []
        for row in rows:
            stocks.append({
                "stock_id": row[0],
                "current_datetime": row[1],
                "serial_number": row[2],
                "display_size": row[3],
                "resolution": row[4],
                "quantity": row[5],
                "purchase_price": row[6],
                "mop": row[7],
                "description": row[8]
            })
        return {"stocks": stocks, "total": len(stocks)}
    finally:
        await db.close()

@api_router.get("/tv-stock/{stock_id}")
async def get_tv_stock_by_id(stock_id: int, current_user: dict = Depends(get_current_user)):
    """Get TV stock by ID"""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM tv_stock WHERE stock_id = ?", (stock_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Stock not found")
        return dict(row)
    finally:
        await db.close()

@api_router.put("/tv-stock/{stock_id}")
async def update_tv_stock(stock_id: int, stock: TVStockCreate, current_user: dict = Depends(get_current_user)):
    """Update TV stock"""
    db = await get_db()
    try:
        await db.execute(
            """UPDATE tv_stock SET serial_number = ?, display_size = ?, resolution = ?,
               quantity = ?, purchase_price = ?, mop = ?, description = ?,
               distributor_name = ?, distributor_number = ?, distributor_address = ?
               WHERE stock_id = ?""",
            (stock.serial_number, stock.display_size, stock.resolution, stock.quantity,
             stock.purchase_price, stock.mop, stock.description, stock.distributor_name,
             stock.distributor_number, stock.distributor_address, stock_id)
        )
        await db.commit()
        return {"message": "TV stock updated successfully"}
    except Exception as e:
        logger.error(f"Error updating TV stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.delete("/tv-stock/{stock_id}")
async def delete_tv_stock(stock_id: int, current_user: dict = Depends(get_current_user)):
    """Delete TV stock"""
    db = await get_db()
    try:
        await db.execute("DELETE FROM tv_stock WHERE stock_id = ?", (stock_id,))
        await db.commit()
        return {"message": "TV stock deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting TV stock: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

# ==================== SECOND HAND STOCK ENDPOINTS ====================

@api_router.get("/second-hand-stock")
async def get_second_hand_stock(current_user: dict = Depends(get_current_user)):
    """Get all second-hand stock"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT stock_id, current_datetime, serial_number, brand, model,
                      ram, rom, quantity, purchase_price, mop, type, description
               FROM second_hand_stock 
               WHERE quantity > 0
               ORDER BY current_datetime DESC"""
        )
        rows = await cursor.fetchall()
        stocks = []
        for row in rows:
            stocks.append({
                "stock_id": row[0],
                "current_datetime": row[1],
                "serial_number": row[2],
                "brand": row[3],
                "model": row[4],
                "ram": row[5],
                "rom": row[6],
                "quantity": row[7],
                "purchase_price": row[8],
                "mop": row[9],
                "type": row[10],
                "description": row[11]
            })
        return {"stocks": stocks, "total": len(stocks)}
    finally:
        await db.close()

# ==================== EXPENSES ENDPOINTS ====================

@api_router.post("/expenses")
async def create_expense(
    expense: ExpenseDetailsCreate,
    current_user: dict = Depends(get_current_user)
):
    """Add new expense"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """INSERT INTO expense_details (
                type_of_expense, expense_details, expense_amount,
                notes, added_by_user_id
            ) VALUES (?, ?, ?, ?, ?)""",
            (
                expense.type_of_expense, expense.expense_details,
                expense.expense_amount, expense.notes, current_user["user_id"]
            )
        )
        await db.commit()
        return {"message": "Expense added successfully", "expense_id": cursor.lastrowid}
    except Exception as e:
        logger.error(f"Error adding expense: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.get("/expenses")
async def get_expenses(current_user: dict = Depends(get_current_user)):
    """Get all expenses"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT expense_id, current_datetime, type_of_expense,
                      expense_details, expense_amount, notes
               FROM expense_details 
               ORDER BY current_datetime DESC"""
        )
        rows = await cursor.fetchall()
        expenses = []
        for row in rows:
            expenses.append({
                "expense_id": row[0],
                "current_datetime": row[1],
                "type_of_expense": row[2],
                "expense_details": row[3],
                "expense_amount": row[4],
                "notes": row[5]
            })
        return {"expenses": expenses, "total": len(expenses)}
    finally:
        await db.close()

# ==================== ENQUIRIES ENDPOINTS ====================

@api_router.post("/enquiries")
async def create_enquiry(
    enquiry: CustomerEnquiryCreate,
    current_user: dict = Depends(get_current_user)
):
    """Add new customer enquiry"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """INSERT INTO customer_enquiry (
                customer_name, customer_number, customer_address,
                enquiry_details, added_by_user_id
            ) VALUES (?, ?, ?, ?, ?)""",
            (
                enquiry.customer_name, enquiry.customer_number,
                enquiry.customer_address, enquiry.enquiry_details,
                current_user["user_id"]
            )
        )
        await db.commit()
        return {"message": "Enquiry added successfully", "enquiry_id": cursor.lastrowid}
    except Exception as e:
        logger.error(f"Error adding enquiry: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.get("/enquiries")
async def get_enquiries(current_user: dict = Depends(get_current_user)):
    """Get all customer enquiries"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT enquiry_id, current_datetime, customer_name,
                      customer_number, customer_address, enquiry_details
               FROM customer_enquiry 
               ORDER BY current_datetime DESC"""
        )
        rows = await cursor.fetchall()
        enquiries = []
        for row in rows:
            enquiries.append({
                "enquiry_id": row[0],
                "current_datetime": row[1],
                "customer_name": row[2],
                "customer_number": row[3],
                "customer_address": row[4],
                "enquiry_details": row[5]
            })
        return {"enquiries": enquiries, "total": len(enquiries)}
    finally:
        await db.close()

# ==================== REPAIRS ENDPOINTS ====================

@api_router.post("/repairs")
async def create_repair(
    repair: CustomerRepairServiceCreate,
    current_user: dict = Depends(get_current_user)
):
    """Add new repair service"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """INSERT INTO customer_repair_service (
                serial_number, mobile_image, brand, model, ram, rom,
                repair_status, repair_cost, selling_price, udhar_amount,
                customer_name, customer_number, customer_address,
                notes, added_by_user_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                repair.serial_number, repair.mobile_image, repair.brand,
                repair.model, repair.ram, repair.rom, repair.repair_status,
                repair.repair_cost, repair.selling_price, repair.udhar_amount,
                repair.customer_name, repair.customer_number,
                repair.customer_address, repair.notes, current_user["user_id"]
            )
        )
        await db.commit()
        return {"message": "Repair service added successfully", "repair_id": cursor.lastrowid}
    except Exception as e:
        logger.error(f"Error adding repair: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await db.close()

@api_router.get("/repairs")
async def get_repairs(current_user: dict = Depends(get_current_user)):
    """Get all repair services"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT repair_id, current_datetime, serial_number, brand,
                      model, ram, rom, repair_status, customer_name,
                      customer_number, repair_cost, selling_price
               FROM customer_repair_service 
               ORDER BY current_datetime DESC"""
        )
        rows = await cursor.fetchall()
        repairs = []
        for row in rows:
            repairs.append({
                "repair_id": row[0],
                "current_datetime": row[1],
                "serial_number": row[2],
                "brand": row[3],
                "model": row[4],
                "ram": row[5],
                "rom": row[6],
                "repair_status": row[7],
                "customer_name": row[8],
                "customer_number": row[9],
                "repair_cost": row[10],
                "selling_price": row[11]
            })
        return {"repairs": repairs, "total": len(repairs)}
    finally:
        await db.close()

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Tulsi Mobile Shop API", "status": "running"}
