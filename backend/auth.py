from datetime import datetime, timedelta
from typing import Optional
import secrets
import logging
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from database import get_db

logger = logging.getLogger(__name__)

# JWT Configuration
SECRET_KEY = "tulsi-mobile-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

security = HTTPBearer()

def generate_otp() -> str:
    """Generate a 6-digit OTP"""
    return str(secrets.randbelow(1000000)).zfill(6)

async def send_otp_email(email: str, otp: str):
    """Mock OTP sending - logs to console"""
    logger.info(f"\n" + "="*60)
    logger.info(f"📧 OTP EMAIL (MOCK)")
    logger.info(f"To: {email}")
    logger.info(f"OTP Code: {otp}")
    logger.info(f"Valid for: 10 minutes")
    logger.info("="*60 + "\n")
    print(f"\n🔐 OTP for {email}: {otp}\n")

async def store_otp(email: str, otp: str):
    """Store OTP in database"""
    db = await get_db()
    try:
        expires_at = datetime.now() + timedelta(minutes=10)
        await db.execute(
            """INSERT INTO otp_codes (email, otp_code, expires_at) 
               VALUES (?, ?, ?)""",
            (email, otp, expires_at.isoformat())
        )
        await db.commit()
    finally:
        await db.close()

async def verify_otp(email: str, otp: str) -> bool:
    """Verify OTP code"""
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT id, expires_at, used FROM otp_codes 
               WHERE email = ? AND otp_code = ? 
               ORDER BY created_at DESC LIMIT 1""",
            (email, otp)
        )
        otp_record = await cursor.fetchone()
        
        if not otp_record:
            return False
        
        if otp_record[2]:  # used
            return False
        
        expires_at = datetime.fromisoformat(otp_record[1])
        if datetime.now() > expires_at:
            return False
        
        # Mark as used
        await db.execute(
            "UPDATE otp_codes SET used = 1 WHERE id = ?",
            (otp_record[0],)
        )
        await db.commit()
        
        return True
    finally:
        await db.close()

async def get_user_by_email(email: str):
    """Get user from database"""
    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT user_id, email, full_name, role, is_active FROM users WHERE email = ?",
            (email,)
        )
        user = await cursor.fetchone()
        if user:
            return {
                "user_id": user[0],
                "email": user[1],
                "full_name": user[2],
                "role": user[3],
                "is_active": user[4]
            }
        return None
    finally:
        await db.close()

def create_access_token(data: dict) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current authenticated user"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: int = payload.get("user_id")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT user_id, email, full_name, role, is_active FROM users WHERE user_id = ?",
            (user_id,)
        )
        user = await cursor.fetchone()
        if user is None or not user[4]:  # is_active
            raise credentials_exception
        
        return {
            "user_id": user[0],
            "email": user[1],
            "full_name": user[2],
            "role": user[3],
            "is_active": user[4]
        }
    finally:
        await db.close()
