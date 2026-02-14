import pytest
from datetime import datetime
import pyotp
from app.services.totp_service import TOTPService, QRService


class TestTOTPService:
    """Test Mini Project #1: TOTP Generator"""

    def test_generate_code(self):
        """Test TOTP code generation"""
        secret = pyotp.random_base32()
        code, expires_at, remaining = TOTPService.generate_code(secret)

        # Verify code format
        assert len(code) == 6
        assert code.isdigit()

        # Verify expiration logic
        assert expires_at > datetime.now().timestamp()
        assert 0 <= remaining <= 30

    def test_generate_code_consistency(self):
        """Test that generated codes match pyotp"""
        secret = "JBSWY3DPEHPK3PXP"  # Test secret
        service_code, _, _ = TOTPService.generate_code(secret)

        totp = pyotp.TOTP(secret)
        expected_code = totp.now()

        assert service_code == expected_code


class TestTOTPVerifier:
    """Test Mini Project #2: TOTP Verifier"""

    def test_verify_valid_code(self):
        """Test verification of current code"""
        secret = pyotp.random_base32()
        totp = pyotp.TOTP(secret)
        code = totp.now()

        is_valid, window_used = TOTPService.verify_code(code, secret, window=1)

        assert is_valid is True
        assert window_used == 0

    def test_verify_invalid_code(self):
        """Test rejection of invalid code"""
        secret = pyotp.random_base32()

        is_valid, window_used = TOTPService.verify_code("000000", secret, window=0)

        assert is_valid is False
        assert window_used is None

    def test_verify_with_window(self):
        """Test time window tolerance"""
        secret = pyotp.random_base32()
        totp = pyotp.TOTP(secret)

        # Get previous time step code
        current_time = datetime.now().timestamp()
        previous_time = current_time - 30
        previous_code = totp.at(previous_time)

        is_valid, window_used = TOTPService.verify_code(previous_code, secret, window=1)

        assert is_valid is True
        assert window_used == -1


class TestQRService:
    """Test Mini Project #4: QR Cloner"""

    def test_generate_provisioning_uri(self):
        """Test provisioning URI generation"""
        secret = "JBSWY3DPEHPK3PXP"
        account_name = "test@example.com"
        issuer = "TestIssuer"

        uri = QRService.generate_provisioning_uri(secret, account_name, issuer)

        assert uri.startswith("otpauth://totp/")
        assert secret in uri
        assert issuer in uri

    def test_parse_provisioning_uri(self):
        """Test parsing of provisioning URI"""
        uri = "otpauth://totp/GitHub:test@example.com?secret=JBSWY3DPEHPK3PXP&issuer=GitHub&algorithm=SHA1&digits=6&period=30"

        result = QRService.parse_provisioning_uri(uri)

        assert result["type"] == "totp"
        assert result["secret"] == "JBSWY3DPEHPK3PXP"
        assert result["issuer"] == "GitHub"
        assert result["account_name"] == "test@example.com"
        assert result["algorithm"] == "SHA1"
        assert result["digits"] == 6
        assert result["period"] == 30


class TestClockSync:
    """Test Mini Project #5: Clock Sync Detector"""

    def test_detect_clock_drift(self):
        """Test clock drift detection"""
        secret = pyotp.random_base32()
        totp = pyotp.TOTP(secret)

        # Generate two consecutive codes
        current_time = datetime.now().timestamp()
        code1 = totp.at(current_time)
        code2 = totp.at(current_time + 30)

        drift_detected, offset_seconds, adjusted_window = (
            TOTPService.detect_clock_drift([code1, code2], secret)
        )

        # With synchronized clock, should detect no drift
        assert isinstance(drift_detected, bool)
        assert isinstance(offset_seconds, int)
        assert isinstance(adjusted_window, int)

    def test_insufficient_codes_error(self):
        """Test error when not enough codes provided"""
        secret = pyotp.random_base32()

        from app.core.exceptions import InsufficientCodesError

        with pytest.raises(InsufficientCodesError):
            TOTPService.detect_clock_drift(["123456"], secret)
