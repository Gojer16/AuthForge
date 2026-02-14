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
    Core logic for Time-based One-Time Password (TOTP) operations.
    Implements RFC 6238 compatibility for use with Google Authenticator and similar apps.
    """

    @staticmethod
    def generate_code(secret: str) -> Tuple[str, int, int]:
        """
        Generates a 6-digit TOTP code based on a Base32 secret key.
        
        Args:
            secret: Base32 encoded secret key.

        Returns:
            A tuple containing (code, unix_timestamp_of_expiration, seconds_remaining_in_window).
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
        Validates a provided TOTP code against a secret key within a specific time window.
        
        Args:
            code: The 6-digit string provided by the user.
            secret: Base32 encoded secret key.
            window: Tolerance window (steps before/after) to account for network/clock lag.

        Returns:
            A tuple containing (is_valid_boolean, integer_offset_used_if_valid).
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
        Analyzes a sequence of codes to determine if the user's device clock has drifted
        relative to the server.
        
        Args:
            codes: A list of at least 2 consecutive TOTP codes.
            secret: Base32 encoded secret key.

        Returns:
            A tuple containing (drift_detected, offset_in_seconds, suggested_window_size).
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
    Utilities for generating and processing QR codes containing TOTP provisioning URIs.
    """

    @staticmethod
    def generate_qr_code(provisioning_uri: str) -> str:
        """
        Encodes a provisioning URI into a base64 string representing a PNG image.
        """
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
        Extracts TOTP parameters from a base64 encoded QR code image.
        (Note: Requires 'pyzbar' or similar for full implementation).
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
        Deconstructs a standard 'otpauth://' URI into its component parameters.
        
        Example: otpauth://totp/Issuer:Account?secret=XXX&issuer=Issuer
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
        """Creates a standard 'otpauth://' URI for device provisioning."""
        totp = pyotp.TOTP(secret)
        return totp.provisioning_uri(name=account_name, issuer_name=issuer)


class AuthService:
    """
    Security-focused service for managing 2FA secrets and initial validations.
    """

    @staticmethod
    def generate_2fa_secret() -> str:
        """Creates a cryptographically secure random Base32 secret."""
        return pyotp.random_base32()

    @staticmethod
    def verify_2fa_code(secret: str, code: str) -> bool:
        """Performs a strict verification of a 2FA code (no window tolerance)."""
        totp = pyotp.TOTP(secret)
        return totp.verify(code)

    @staticmethod
    def get_current_2fa_code(secret: str) -> str:
        """Returns the current valid code for a given secret (primarily for debugging)."""
        totp = pyotp.TOTP(secret)
        return totp.now()
