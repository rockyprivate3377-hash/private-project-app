import aiosqlite
import os
from pathlib import Path
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

DB_PATH = Path(__file__).parent / "tulsi_mobile.db"

async def get_db():
    """Get database connection"""
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    return db

async def init_database():
    """Initialize database with all tables and default admin user"""
    db = await get_db()
    
    try:
        # Users table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                user_id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'staff',
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # OTP table for authentication
        await db.execute("""
            CREATE TABLE IF NOT EXISTS otp_codes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL,
                otp_code TEXT NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                used INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # MobileStock table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS mobile_stock (
                stock_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                phone_type TEXT NOT NULL DEFAULT 'Smartphone',
                serial_number TEXT UNIQUE NOT NULL,
                brand TEXT NOT NULL,
                model TEXT NOT NULL,
                ram TEXT NOT NULL,
                rom TEXT NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 1,
                purchase_price REAL NOT NULL,
                mop REAL,
                description TEXT,
                distributor_name TEXT NOT NULL,
                distributor_number TEXT,
                distributor_address TEXT,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # AccessoriesStock table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS accessories_stock (
                stock_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                serial_number TEXT UNIQUE NOT NULL,
                type TEXT NOT NULL,
                brand TEXT NOT NULL,
                model TEXT NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 1,
                purchase_price REAL NOT NULL,
                description TEXT,
                distributor_name TEXT NOT NULL,
                distributor_number TEXT,
                distributor_address TEXT,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # TVStock table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS tv_stock (
                stock_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                serial_number TEXT UNIQUE NOT NULL,
                display_size REAL NOT NULL,
                resolution TEXT,
                quantity INTEGER NOT NULL DEFAULT 1,
                purchase_price REAL NOT NULL,
                mop REAL,
                description TEXT,
                distributor_name TEXT NOT NULL,
                distributor_number TEXT,
                distributor_address TEXT,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # SecondHandStock table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS second_hand_stock (
                stock_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                serial_number TEXT UNIQUE NOT NULL,
                brand TEXT NOT NULL,
                model TEXT NOT NULL,
                ram TEXT NOT NULL,
                rom TEXT NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 1,
                purchase_price REAL,
                mop REAL,
                type TEXT NOT NULL DEFAULT 'Old',
                new_mobile_sell_id INTEGER,
                description TEXT,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (new_mobile_sell_id) REFERENCES mobile_sell(sell_id),
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # MobileSell table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS mobile_sell (
                sell_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                stock_id INTEGER NOT NULL,
                mobile_image TEXT NOT NULL,
                gift_section INTEGER NOT NULL DEFAULT 0,
                gift_accessory_ids TEXT,
                group_zone INTEGER NOT NULL DEFAULT 0,
                group_zone_amount REAL,
                purchase_type TEXT NOT NULL,
                selling_price REAL,
                cash_amount REAL,
                account_amount REAL,
                down_payment REAL,
                emi_amount REAL,
                number_of_emis INTEGER,
                udhar_amount REAL,
                customer_name TEXT NOT NULL,
                customer_number TEXT NOT NULL,
                customer_address TEXT,
                exchange_old INTEGER NOT NULL DEFAULT 0,
                added_by_user_id INTEGER NOT NULL,
                notes TEXT,
                FOREIGN KEY (stock_id) REFERENCES mobile_stock(stock_id),
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # MobileExchangeDetails table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS mobile_exchange_details (
                exchange_detail_id INTEGER PRIMARY KEY AUTOINCREMENT,
                mobile_sell_id INTEGER NOT NULL,
                serial_number TEXT UNIQUE NOT NULL,
                image TEXT NOT NULL,
                brand TEXT NOT NULL,
                model TEXT NOT NULL,
                ram TEXT NOT NULL,
                rom TEXT NOT NULL,
                mobile_condition TEXT NOT NULL,
                exchange_price REAL NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 1,
                type TEXT NOT NULL DEFAULT 'Exchange',
                added_by_user_id INTEGER NOT NULL,
                notes TEXT,
                FOREIGN KEY (mobile_sell_id) REFERENCES mobile_sell(sell_id),
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # TVSell table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS tv_sell (
                sell_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                stock_id INTEGER NOT NULL,
                tv_image TEXT NOT NULL,
                gift_section INTEGER NOT NULL DEFAULT 0,
                gift_accessory_ids TEXT,
                group_zone INTEGER NOT NULL DEFAULT 0,
                group_zone_amount REAL,
                purchase_type TEXT NOT NULL,
                selling_price REAL,
                cash_amount REAL,
                account_amount REAL,
                down_payment REAL,
                emi_amount REAL,
                number_of_emis INTEGER,
                udhar_amount REAL,
                customer_name TEXT NOT NULL,
                customer_number TEXT NOT NULL,
                customer_address TEXT,
                added_by_user_id INTEGER NOT NULL,
                notes TEXT,
                FOREIGN KEY (stock_id) REFERENCES tv_stock(stock_id),
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # AccessoriesSell table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS accessories_sell (
                sell_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                stock_id INTEGER NOT NULL,
                product_image TEXT NOT NULL,
                purchase_type TEXT NOT NULL,
                udhar_amount REAL,
                customer_name TEXT NOT NULL,
                customer_number TEXT NOT NULL,
                customer_address TEXT,
                added_by_user_id INTEGER NOT NULL,
                notes TEXT,
                FOREIGN KEY (stock_id) REFERENCES accessories_stock(stock_id),
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # SecondhandSale table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS secondhand_sale (
                sell_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                stock_id INTEGER NOT NULL,
                product_image TEXT NOT NULL,
                purchase_type TEXT NOT NULL,
                udhar_amount REAL,
                customer_name TEXT NOT NULL,
                customer_number TEXT NOT NULL,
                customer_address TEXT,
                added_by_user_id INTEGER NOT NULL,
                notes TEXT,
                FOREIGN KEY (stock_id) REFERENCES second_hand_stock(stock_id),
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # CustomerRepairService table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS customer_repair_service (
                repair_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                serial_number TEXT UNIQUE NOT NULL,
                mobile_image TEXT NOT NULL,
                brand TEXT NOT NULL,
                model TEXT NOT NULL,
                ram TEXT NOT NULL,
                rom TEXT NOT NULL,
                repair_status TEXT NOT NULL DEFAULT 'Pending',
                repair_cost REAL,
                selling_price REAL,
                udhar_amount REAL,
                customer_name TEXT NOT NULL,
                customer_number TEXT NOT NULL,
                customer_address TEXT,
                added_by_user_id INTEGER NOT NULL,
                notes TEXT,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # RepairedParts table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS repaired_parts (
                part_id INTEGER PRIMARY KEY AUTOINCREMENT,
                repair_id INTEGER NOT NULL,
                part_name TEXT NOT NULL,
                part_details TEXT,
                quantity INTEGER NOT NULL DEFAULT 1,
                price REAL NOT NULL,
                supplier_name TEXT,
                supplier_number TEXT,
                supplier_address TEXT,
                added_by_user_id INTEGER NOT NULL,
                purchase_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (repair_id) REFERENCES customer_repair_service(repair_id),
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # ExchangeMobileRepair table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS exchange_mobile_repair (
                repair_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                second_hand_stock_id INTEGER NOT NULL,
                condition_details TEXT NOT NULL,
                repaired_by TEXT NOT NULL,
                total_repair_cost REAL NOT NULL,
                added_by_user_id INTEGER NOT NULL,
                notes TEXT,
                FOREIGN KEY (second_hand_stock_id) REFERENCES second_hand_stock(stock_id),
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # OtherStockPurchase table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS other_stock_purchase (
                purchase_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                product_name TEXT NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 1,
                purchase_price REAL NOT NULL,
                notes TEXT,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # OtherSell table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS other_sell (
                sell_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                sell_type TEXT NOT NULL,
                details TEXT,
                selling_price REAL NOT NULL,
                added_by_user_id INTEGER NOT NULL,
                notes TEXT,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # ReturnProduct table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS return_product (
                return_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                product_type TEXT NOT NULL,
                sell_id INTEGER NOT NULL,
                return_amount REAL NOT NULL,
                notes TEXT NOT NULL,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # ExpenseDetails table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS expense_details (
                expense_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                type_of_expense TEXT NOT NULL,
                expense_details TEXT,
                expense_amount REAL NOT NULL,
                notes TEXT,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # CustomerEnquiry table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS customer_enquiry (
                enquiry_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                customer_name TEXT NOT NULL,
                customer_number TEXT NOT NULL,
                customer_address TEXT,
                enquiry_details TEXT NOT NULL,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        # PartsPurchase table
        await db.execute("""
            CREATE TABLE IF NOT EXISTS parts_purchase (
                purchase_id INTEGER PRIMARY KEY AUTOINCREMENT,
                current_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                part_name TEXT NOT NULL,
                part_details TEXT,
                price REAL NOT NULL,
                distributor_name TEXT NOT NULL,
                distributor_number TEXT,
                distributor_address TEXT,
                notes TEXT,
                added_by_user_id INTEGER NOT NULL,
                FOREIGN KEY (added_by_user_id) REFERENCES users(user_id)
            )
        """)
        
        await db.commit()
        
        # Check if default admin exists
        cursor = await db.execute(
            "SELECT user_id FROM users WHERE email = ?",
            ("tulsimobile65@gmail.com",)
        )
        admin_exists = await cursor.fetchone()
        
        if not admin_exists:
            # Create default admin user
            await db.execute(
                """INSERT INTO users (email, full_name, role, is_active) 
                   VALUES (?, ?, ?, ?)""",
                ("tulsimobile65@gmail.com", "Admin User", "admin", 1)
            )
            await db.commit()
            logger.info("Default admin user created: tulsimobile65@gmail.com")
        
        logger.info("Database initialized successfully")
        
    except Exception as e:
        logger.error(f"Error initializing database: {e}")
        raise
    finally:
        await db.close()
