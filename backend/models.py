from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# Auth Models
class SendOTPRequest(BaseModel):
    email: EmailStr

class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class UserResponse(BaseModel):
    user_id: int
    email: str
    full_name: str
    role: str
    is_active: bool

# Stock Models
class MobileStockCreate(BaseModel):
    phone_type: str = "Smartphone"
    serial_number: str
    brand: str
    model: str
    ram: str
    rom: str
    quantity: int = 1
    purchase_price: float
    mop: Optional[float] = None
    description: Optional[str] = None
    distributor_name: str
    distributor_number: Optional[str] = None
    distributor_address: Optional[str] = None

class AccessoriesStockCreate(BaseModel):
    serial_number: str
    type: str
    brand: str
    model: str
    quantity: int = 1
    purchase_price: float
    description: Optional[str] = None
    distributor_name: str
    distributor_number: Optional[str] = None
    distributor_address: Optional[str] = None

class TVStockCreate(BaseModel):
    serial_number: str
    display_size: float
    resolution: Optional[str] = None
    quantity: int = 1
    purchase_price: float
    mop: Optional[float] = None
    description: Optional[str] = None
    distributor_name: str
    distributor_number: Optional[str] = None
    distributor_address: Optional[str] = None

# Sell Models
class MobileSellCreate(BaseModel):
    stock_id: int
    mobile_image: str  # base64
    gift_section: bool = False
    gift_accessory_ids: Optional[str] = None
    group_zone: bool = False
    group_zone_amount: Optional[float] = None
    purchase_type: str
    selling_price: Optional[float] = None
    cash_amount: Optional[float] = None
    account_amount: Optional[float] = None
    down_payment: Optional[float] = None
    emi_amount: Optional[float] = None
    number_of_emis: Optional[int] = None
    udhar_amount: Optional[float] = None
    customer_name: str
    customer_number: str
    customer_address: Optional[str] = None
    exchange_old: bool = False
    notes: Optional[str] = None

class MobileExchangeDetailsCreate(BaseModel):
    serial_number: str
    image: str  # base64
    brand: str
    model: str
    ram: str
    rom: str
    mobile_condition: str
    exchange_price: float
    quantity: int = 1
    notes: Optional[str] = None

# Repair Models
class CustomerRepairServiceCreate(BaseModel):
    serial_number: str
    mobile_image: str  # base64
    brand: str
    model: str
    ram: str
    rom: str
    repair_status: str = "Pending"
    repair_cost: Optional[float] = None
    selling_price: Optional[float] = None
    udhar_amount: Optional[float] = None
    customer_name: str
    customer_number: str
    customer_address: Optional[str] = None
    notes: Optional[str] = None

class RepairedPartsCreate(BaseModel):
    repair_id: int
    part_name: str
    part_details: Optional[str] = None
    quantity: int = 1
    price: float
    supplier_name: Optional[str] = None
    supplier_number: Optional[str] = None
    supplier_address: Optional[str] = None

# Expense & Enquiry Models
class ExpenseDetailsCreate(BaseModel):
    type_of_expense: str
    expense_details: Optional[str] = None
    expense_amount: float
    notes: Optional[str] = None

class CustomerEnquiryCreate(BaseModel):
    customer_name: str
    customer_number: str
    customer_address: Optional[str] = None
    enquiry_details: str

class ReturnProductCreate(BaseModel):
    product_type: str
    sell_id: int
    return_amount: float
    notes: str
