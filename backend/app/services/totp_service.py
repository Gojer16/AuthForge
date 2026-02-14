import pyotp
import qrcode
import io
import base64
import re
from urllib.parse import urlparse, parse_qs
from typing import Optional, Tuple, List
from datetime import datetime
from PIL import Image
import numpy as np

from app.core.exceptions import (
    InvalidCodeError,
    QRCodeError,
    InvalidQRError,
    ClockSyncError,
    InsufficientCodesError,
)


class TOTPService:
    """
    Mini Project #1: TOTP Generator
    Generates TOTP codes compatible with Google Authenticator
    """

    @staticmethod
    def generate_code(secret: str) -> Tuple[str, int, int]:
        """
        Generate a TOTP code from a Base32 secret

        Returns:
            Tuple of (code, expires_at_timestamp, remaining_seconds)
        """
        totp = pyotp.TOTP(secret)
        code = totp.now()

        # Calculate expiration
        current_time = datetime.now().timestamp()
        time_step = 30  # Standard TOTP period
        current_step = int(current_time // time_step)
        expires_at = int((current_step + 1) * time_step)
        remaining_seconds = int(expires_at - current_time)

        return code, expires_at, remaining_seconds

    @staticmethod
    def verify_code(
        code: str, secret: str, window: int = 1
    ) -> Tuple[bool, Optional[int]]:
        """
        Mini Project #2: TOTP Verifier
        Verify a TOTP code within a time window

        Args:
            code: The 6-digit code to verify
            secret: Base32 encoded secret
            window: Number of time steps to check before/after current (default: 1)

        Returns:
            Tuple of (is_valid, window_used)
        """
        totp = pyotp.TOTP(secret)

        # Verify with window
        is_valid = totp.verify(code, valid_window=window)

        if not is_valid:
            return False, None

        # Determine which window was used
        current_time = datetime.now().timestamp()
        time_step = 30
        current_step = int(current_time // time_step)

        for offset in range(-window, window + 1):
            check_time = current_time + (offset * time_step)
            if totp.at(check_time) == code:
                return True, offset

        return True, 0

    @staticmethod
    def detect_clock_drift(codes: List[str], secret: str) -> Tuple[bool, int, int]:
        """
        Mini Project #5: Clock Sync Detector
        Detect if user's clock is desynchronized

        Args:
            codes: List of consecutive TOTP codes (minimum 2)
            secret: Base32 encoded secret

        Returns:
            Tuple of (drift_detected, offset_seconds, adjusted_window)
        """
        if len(codes) < 2:
            raise InsufficientCodesError(
                "At least 2 consecutive codes required for sync"
            )

        totp = pyotp.TOTP(secret)
        current_time = datetime.now().timestamp()
        time_step = 30

        # Try to find the time offset that makes the codes valid
        best_offset = 0
        codes_matched = 0

        # Search within a reasonable window (-5 to +5 minutes)
        for offset_steps in range(-10, 11):
            offset_time = current_time + (offset_steps * time_step)
            matched = 0

            for i, code in enumerate(codes):
                # Codes should be consecutive
                expected_time = offset_time + (i * time_step)
                expected_code = totp.at(expected_time)

                if expected_code == code:
                    matched += 1

            if matched > codes_matched:
                codes_matched = matched
                best_offset = offset_steps

        drift_detected = codes_matched >= len(codes) - 1  # Allow one mismatch
        offset_seconds = best_offset * time_step

        # Calculate adjusted window based on drift
        adjusted_window = min(3, abs(best_offset) + 1) if drift_detected else 1

        return drift_detected, offset_seconds, adjusted_window


class QRService:
    """
    Mini Project #4: QR Cloner
    Handles QR code generation and decoding
    """

    @staticmethod
    def generate_qr_code(provisioning_uri: str) -> str:
        """Generate QR code as base64 encoded image"""
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(provisioning_uri)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")

        # Convert to base64
        buffered = io.BytesIO()
        img.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()

        return f"data:image/png;base64,{img_str}"

    @staticmethod
    def decode_qr_code(image_data: str) -> dict:
        """
        Decode QR code from base64 image and extract TOTP parameters

        Args:
            image_data: Base64 encoded image data

        Returns:
            Dictionary with extracted TOTP parameters
        """
        try:
            # Remove data URL prefix if present
            if "," in image_data:
                image_data = image_data.split(",")[1]

            # Decode base64
            image_bytes = base64.b64decode(image_data)
            image = Image.open(io.BytesIO(image_bytes))

            # Convert to numpy array for processing
            img_array = np.array(image)

            # For now, we'll use a simple approach - parse from provisioning URI
            # In production, you'd use pyzbar or similar
            # This is a placeholder for the actual QR decoding

            raise NotImplementedError(
                "QR decoding requires additional dependencies. "
                "Install with: pip install pyzbar zbar-py"
            )

        except Exception as e:
            raise InvalidQRError(f"Failed to decode QR code: {str(e)}")

    @staticmethod
    def parse_provisioning_uri(uri: str) -> dict:
        """
        Parse otpauth:// URI and extract parameters

        Example URI:
        otpauth://totp/GitHub:user@example.com?secret=XXX&issuer=GitHub
        """
        try:
            parsed = urlparse(uri)

            if parsed.scheme != "otpauth":
                raise InvalidQRError("Invalid URI scheme. Expected 'otpauth'")

            params = parse_qs(parsed.query)
            path = parsed.path

            # Extract account info from path
            account_info = path.lstrip("/")
            if ":" in account_info:
                issuer_from_path, account_name = account_info.split(":", 1)
            else:
                issuer_from_path = None
                account_name = account_info

            result = {
                "type": parsed.hostname,  # totp or hotp
                "secret": params.get("secret", [None])[0],
                "issuer": params.get("issuer", [issuer_from_path])[0],
                "account_name": account_name,
                "algorithm": params.get("algorithm", ["SHA1"])[0],
                "digits": int(params.get("digits", ["6"])[0]),
                "period": int(params.get("period", ["30"])[0]),
                "provisioning_uri": uri,
            }

            if not result["secret"]:
                raise InvalidQRError("No secret found in provisioning URI")

            return result

        except Exception as e:
            raise InvalidQRError(f"Failed to parse provisioning URI: {str(e)}")

    @staticmethod
    def generate_provisioning_uri(
        secret: str, account_name: str, issuer: Optional[str] = None
    ) -> str:
        """Generate otpauth:// provisioning URI"""
        totp = pyotp.TOTP(secret)
        return totp.provisioning_uri(name=account_name, issuer_name=issuer)


class AuthService:
    """
    Mini Project #3: Login System with 2FA
    Handles user authentication and 2FA setup
    """

    @staticmethod
    def generate_2fa_secret() -> str:
        """Generate a new random Base32 secret for 2FA"""
        return pyotp.random_base32()

    @staticmethod
    def verify_2fa_code(secret: str, code: str) -> bool:
        """Verify a 2FA code against a secret"""
        totp = pyotp.TOTP(secret)
        return totp.verify(code)

    @staticmethod
    def get_current_2fa_code(secret: str) -> str:
        """Get current 2FA code (for testing)"""
        totp = pyotp.TOTP(secret)
        return totp.now()
