class TOTPError(Exception):
    """Base exception for TOTP-related errors"""

    pass


class InvalidCodeError(TOTPError):
    """Raised when TOTP code is invalid"""

    pass


class SecretNotFoundError(TOTPError):
    """Raised when TOTP secret is not found"""

    pass


class QRCodeError(Exception):
    """Base exception for QR code errors"""

    pass


class InvalidQRError(QRCodeError):
    """Raised when QR code is invalid or cannot be decoded"""

    pass


class AuthenticationError(Exception):
    """Base exception for authentication errors"""

    pass


class InvalidCredentialsError(AuthenticationError):
    """Raised when credentials are invalid"""

    pass


class UserExistsError(AuthenticationError):
    """Raised when user already exists"""

    pass


class ClockSyncError(Exception):
    """Base exception for clock synchronization errors"""

    pass


class InsufficientCodesError(ClockSyncError):
    """Raised when not enough codes provided for sync"""

    pass
