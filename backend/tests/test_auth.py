import pytest
from datetime import timedelta
from jose import jwt

from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    decode_token,
)
from app.core.config import get_settings

settings = get_settings()


class TestPasswordSecurity:
    """Test password hashing and verification"""

    def test_password_hashing(self):
        """Test that passwords are properly hashed"""
        password = "testpassword123"
        hashed = get_password_hash(password)

        # Hash should be different from plaintext
        assert hashed != password
        # Hash should be bcrypt format
        assert hashed.startswith("$2b$")

    def test_password_verification(self):
        """Test password verification"""
        password = "testpassword123"
        hashed = get_password_hash(password)

        # Correct password should verify
        assert verify_password(password, hashed) is True
        # Wrong password should fail
        assert verify_password("wrongpassword", hashed) is False


class TestJWTToken:
    """Test JWT token generation and validation"""

    def test_create_access_token(self):
        """Test access token creation"""
        data = {"sub": 1, "username": "testuser"}
        token = create_access_token(data)

        # Should return a string token
        assert isinstance(token, str)
        assert len(token) > 0

    def test_decode_token(self):
        """Test token decoding"""
        data = {"sub": "1", "username": "testuser"}
        token = create_access_token(data)
        decoded = decode_token(token)

        assert decoded is not None
        assert decoded["sub"] == "1"
        assert decoded["username"] == "testuser"

    def test_decode_invalid_token(self):
        """Test handling of invalid token"""
        decoded = decode_token("invalid.token.here")
        assert decoded is None

    def test_token_expiration(self):
        """Test that tokens expire correctly"""
        data = {"sub": 1}
        # Create token that expires immediately
        token = create_access_token(data, expires_delta=timedelta(seconds=-1))
        decoded = decode_token(token)

        # Should return None for expired token
        assert decoded is None
