from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import Optional

from app.db.base import get_db
from app.schemas import (
    UserCreate,
    UserResponse,
    LoginRequest,
    Login2FARequest,
    Token,
    Setup2FAResponse,
    Verify2FARequest,
    Verify2FAResponse,
)
from app.services.auth_service import UserService, LoginAttemptService
from app.services.totp_service import AuthService, QRService
from app.core.security import create_access_token, create_refresh_token, decode_token
from app.api.deps import get_current_user
from app.models import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED
)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user account"""
    try:
        user = UserService.create_user(db, user_data)
        return user
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/login", response_model=Token)
def login(request: Request, credentials: LoginRequest, db: Session = Depends(get_db)):
    """
    Login with username and password.
    If 2FA is enabled, returns partial token requiring TOTP code.
    """
    user = UserService.authenticate_user(db, credentials.username, credentials.password)

    if not user:
        LoginAttemptService.log_attempt(
            db,
            None,
            request.client.host,
            request.headers.get("user-agent"),
            False,
            "Invalid credentials",
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )

    # If 2FA is enabled, return partial token
    if user.is_2fa_enabled:
        temp_token = create_access_token(
            data={"sub": user.id, "2fa_pending": True},
            expires_delta=None,  # Short expiry handled in verification
        )
        return Token(
            access_token=temp_token,
            refresh_token="",  # Only provide after 2FA
            token_type="bearer",
        )

    # No 2FA, issue full tokens
    LoginAttemptService.log_attempt(
        db, user.id, request.client.host, request.headers.get("user-agent"), True
    )

    access_token = create_access_token(data={"sub": user.id})
    refresh_token = create_refresh_token(data={"sub": user.id})

    return Token(
        access_token=access_token, refresh_token=refresh_token, token_type="bearer"
    )


@router.post("/login/2fa", response_model=Token)
def login_2fa(request: Request, data: Login2FARequest, db: Session = Depends(get_db)):
    """Complete login with TOTP code"""
    user = UserService.authenticate_user(db, data.username, data.password)

    if not user or not user.is_2fa_enabled:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials"
        )

    # Verify TOTP code
    if not AuthService.verify_2fa_code(user.totp_secret, data.totp_code):
        LoginAttemptService.log_attempt(
            db,
            user.id,
            request.client.host,
            request.headers.get("user-agent"),
            False,
            "Invalid 2FA code",
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid 2FA code"
        )

    # Success - issue tokens
    LoginAttemptService.log_attempt(
        db, user.id, request.client.host, request.headers.get("user-agent"), True
    )

    access_token = create_access_token(data={"sub": user.id})
    refresh_token = create_refresh_token(data={"sub": user.id})

    return Token(
        access_token=access_token, refresh_token=refresh_token, token_type="bearer"
    )


@router.post("/2fa/setup", response_model=Setup2FAResponse)
def setup_2fa(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """
    Mini Project #3: Setup 2FA

    Generates a new TOTP secret and QR code for the user.
    User must verify the code before 2FA is enabled.
    """
    # Generate new secret
    secret = AuthService.generate_2fa_secret()

    # Generate provisioning URI
    provisioning_uri = QRService.generate_provisioning_uri(
        secret=secret, account_name=current_user.email, issuer="CopyGoogleAuth"
    )

    # Generate QR code
    qr_code = QRService.generate_qr_code(provisioning_uri)

    # Temporarily store secret (will be confirmed on verification)
    # In production, use Redis or temp storage

    return Setup2FAResponse(
        secret=secret,
        qr_code_url=qr_code,
        provisioning_uri=provisioning_uri,
        manual_entry_key=secret,
    )


@router.post("/2fa/verify", response_model=Verify2FAResponse)
def verify_2fa_setup(
    data: Verify2FARequest,
    secret: str,  # Pass secret from setup step
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Verify and enable 2FA after scanning QR code"""
    if AuthService.verify_2fa_code(secret, data.code):
        UserService.enable_2fa(db, current_user.id, secret)
        return Verify2FAResponse(success=True, message="2FA enabled successfully")

    return Verify2FAResponse(success=False, message="Invalid code. Please try again.")


@router.delete("/2fa")
def disable_2fa(
    code: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Disable 2FA after verifying current code"""
    if not AuthService.verify_2fa_code(current_user.totp_secret, code):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid 2FA code"
        )

    UserService.disable_2fa(db, current_user.id)
    return {"message": "2FA disabled successfully"}


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information"""
    return current_user
