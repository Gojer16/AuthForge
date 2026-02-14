from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# User schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)


class UserResponse(UserBase):
    id: int
    is_active: bool
    is_2fa_enabled: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Auth schemas
class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: Optional[int] = None


class LoginRequest(BaseModel):
    username: str
    password: str


class Login2FARequest(BaseModel):
    username: str
    password: str
    totp_code: str = Field(..., min_length=6, max_length=6)


# TOTP schemas
class TOTPGenerateRequest(BaseModel):
    secret: str
    issuer: Optional[str] = None
    account_name: Optional[str] = None


class TOTPGenerateResponse(BaseModel):
    code: str
    expires_at: int
    remaining_seconds: int
    period: int = 30


class TOTPVerifyRequest(BaseModel):
    code: str = Field(..., min_length=6, max_length=6)
    secret: str
    window: int = Field(default=1, ge=0, le=3)


class TOTPVerifyResponse(BaseModel):
    valid: bool
    window_used: Optional[int] = None
    message: str


class TOTPAccountCreate(BaseModel):
    issuer: Optional[str] = None
    account_name: str
    secret: str


class TOTPAccountResponse(BaseModel):
    id: int
    issuer: Optional[str]
    account_name: str
    created_at: datetime

    class Config:
        from_attributes = True


class TOTPAccountWithCode(TOTPAccountResponse):
    code: str
    remaining_seconds: int


# 2FA schemas
class Setup2FAResponse(BaseModel):
    secret: str
    qr_code_url: str
    provisioning_uri: str
    manual_entry_key: str


class Verify2FARequest(BaseModel):
    code: str = Field(..., min_length=6, max_length=6)


class Verify2FAResponse(BaseModel):
    success: bool
    message: str


# QR Code schemas
class QRDecodeRequest(BaseModel):
    image_data: str  # base64 encoded image


class QRDecodeResponse(BaseModel):
    success: bool
    secret: Optional[str] = None
    issuer: Optional[str] = None
    account_name: Optional[str] = None
    algorithm: Optional[str] = None
    digits: Optional[int] = None
    period: Optional[int] = None
    provisioning_uri: Optional[str] = None
    message: str


# Clock sync schemas
class ClockSyncRequest(BaseModel):
    codes: List[str] = Field(..., min_length=2, max_length=5)
    secret: str


class ClockSyncResponse(BaseModel):
    drift_detected: bool
    offset_seconds: int
    adjusted_window: int
    message: str
