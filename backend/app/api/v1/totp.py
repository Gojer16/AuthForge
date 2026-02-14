from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.base import get_db
from app.schemas import (
    TOTPGenerateRequest,
    TOTPGenerateResponse,
    TOTPVerifyRequest,
    TOTPVerifyResponse,
)
from app.services.totp_service import TOTPService
from app.core.exceptions import TOTPError

router = APIRouter(prefix="/totp", tags=["TOTP"])


@router.get("/generate", response_model=TOTPGenerateResponse)
def generate_totp(secret: str, db: Session = Depends(get_db)):
    """
    Mini Project #1: Generate TOTP code from secret

    Takes a Base32 secret and generates a 6-digit TOTP code
    compatible with Google Authenticator.
    """
    try:
        code, expires_at, remaining = TOTPService.generate_code(secret)
        return TOTPGenerateResponse(
            code=code, expires_at=expires_at, remaining_seconds=remaining, period=30
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to generate TOTP: {str(e)}",
        )


@router.post("/verify", response_model=TOTPVerifyResponse)
def verify_totp(request: TOTPVerifyRequest, db: Session = Depends(get_db)):
    """
    Mini Project #2: Verify TOTP code

    Validates a TOTP code against a secret with configurable time window.
    Window tolerance: checks current, previous, and next time steps.
    """
    try:
        is_valid, window_used = TOTPService.verify_code(
            code=request.code, secret=request.secret, window=request.window
        )

        return TOTPVerifyResponse(
            valid=is_valid,
            window_used=window_used,
            message="Code is valid" if is_valid else "Invalid code",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Verification failed: {str(e)}",
        )


@router.post("/sync", response_model=dict)
def sync_clock(codes: List[str], secret: str, db: Session = Depends(get_db)):
    """
    Mini Project #5: Clock Synchronization

    Detects if user's device clock is desynchronized.
    Requires 2+ consecutive codes to calculate time drift.
    """
    try:
        drift_detected, offset_seconds, adjusted_window = (
            TOTPService.detect_clock_drift(codes=codes, secret=secret)
        )

        return {
            "drift_detected": drift_detected,
            "offset_seconds": offset_seconds,
            "adjusted_window": adjusted_window,
            "message": (
                f"Clock drift detected: {offset_seconds}s"
                if drift_detected
                else "Clock is synchronized"
            ),
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Clock sync failed: {str(e)}",
        )
