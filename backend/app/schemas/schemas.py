from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# User schemas
class UserBase(BaseModel):
    """Base user data used across multiple schemas."""
    username: str
    email: EmailStr


class UserCreate(UserBase):
    """Schema for user registration, requiring a secure password."""
    password: str = Field(..., min_length=8)


class UserResponse(UserBase):
    """Public user profile information returned by the API."""
    id: int
    is_active: bool
    is_2fa_enabled: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Auth schemas
class Token(BaseModel):
    """Response schema containing JWT access and refresh tokens."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """Structure of the data embedded within a JWT token."""
    sub: Optional[str] = None


class LoginRequest(BaseModel):
    """Basic credential-based login request."""
    username: str
    password: str


class Login2FARequest(BaseModel):
    """Login request for accounts with mandatory two-factor authentication."""
    username: str
    password: str
    totp_code: str = Field(..., min_length=6, max_length=6)


# TOTP schemas
class TOTPGenerateRequest(BaseModel):
    """Request to generate a code for a specific secret key."""
    secret: str
    issuer: Optional[str] = None
    account_name: Optional[str] = None


class TOTPGenerateResponse(BaseModel):
    """Response containing the generated 6-digit code and its validity period."""
    code: str
    expires_at: int
    remaining_seconds: int
    period: int = 30


class TOTPVerifyRequest(BaseModel):
    """Request to validate a code, with optional window tolerance."""
    code: str = Field(..., min_length=6, max_length=6)
    secret: str
    window: int = Field(default=1, ge=0, le=3)


class TOTPVerifyResponse(BaseModel):
    """Result of a code verification attempt."""
    valid: bool
    window_used: Optional[int] = None
    message: str


class TOTPAccountCreate(BaseModel):
    """Data required to register a new TOTP account/key."""
    issuer: Optional[str] = None
    account_name: str
    secret: str


class TOTPAccountResponse(BaseModel):
    """Information about a registered TOTP account."""
    id: int
    issuer: Optional[str]
    account_name: str
    created_at: datetime

    class Config:
        from_attributes = True


class TOTPAccountWithCode(TOTPAccountResponse):
    """Extended account info including the currently valid code."""
    code: str
    remaining_seconds: int


# 2FA schemas
class Setup2FAResponse(BaseModel):
    """Response containing data needed to provision a 2FA device."""
    secret: str
    qr_code_url: str
    provisioning_uri: str
    manual_entry_key: str


class Verify2FARequest(BaseModel):
    """Initial verification request during 2FA setup."""
    code: str = Field(..., min_length=6, max_length=6)


class Verify2FAResponse(BaseModel):
    """Result of the initial 2FA setup verification."""
    success: bool
    message: str


# QR Code schemas
class QRDecodeRequest(BaseModel):
    """Request to decode an image containing an otpauth QR code."""
    image_data: str  # base64 encoded image


class QRDecodeResponse(BaseModel):
    """Extracted parameters from a decoded QR code."""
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
    """Request to detect clock drift using multiple consecutive codes."""
    codes: List[str] = Field(..., min_length=2, max_length=5)
    secret: str


class ClockSyncResponse(BaseModel):
    """Result of the clock synchronization analysis."""
    drift_detected: bool
    offset_seconds: int
    adjusted_window: int
    message: str
