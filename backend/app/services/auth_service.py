from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime

from app.models import User, LoginAttempt
from app.schemas import UserCreate
from app.core.security import get_password_hash, verify_password
from app.core.exceptions import InvalidCredentialsError, UserExistsError


class UserService:
    """Handle user-related database operations"""

    @staticmethod
    def get_user_by_username(db: Session, username: str) -> Optional[User]:
        return db.query(User).filter(User.username == username).first()

    @staticmethod
    def get_user_by_email(db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def create_user(db: Session, user_data: UserCreate) -> User:
        # Check if user exists
        if UserService.get_user_by_username(db, user_data.username):
            raise UserExistsError(f"Username '{user_data.username}' already exists")

        if UserService.get_user_by_email(db, user_data.email):
            raise UserExistsError(f"Email '{user_data.email}' already exists")

        # Create user
        db_user = User(
            username=user_data.username,
            email=user_data.email,
            hashed_password=get_password_hash(user_data.password),
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user

    @staticmethod
    def authenticate_user(db: Session, username: str, password: str) -> Optional[User]:
        user = UserService.get_user_by_username(db, username)
        if not user:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        return user

    @staticmethod
    def enable_2fa(db: Session, user_id: int, secret: str):
        user = UserService.get_user_by_id(db, user_id)
        if user:
            user.totp_secret = secret
            user.is_2fa_enabled = True
            db.commit()
            db.refresh(user)
        return user

    @staticmethod
    def disable_2fa(db: Session, user_id: int):
        user = UserService.get_user_by_id(db, user_id)
        if user:
            user.totp_secret = None
            user.is_2fa_enabled = False
            user.time_offset_seconds = 0
            db.commit()
            db.refresh(user)
        return user

    @staticmethod
    def update_time_offset(db: Session, user_id: int, offset_seconds: int):
        user = UserService.get_user_by_id(db, user_id)
        if user:
            user.time_offset_seconds = offset_seconds
            db.commit()
            db.refresh(user)
        return user


class LoginAttemptService:
    """Track login attempts for security"""

    @staticmethod
    def log_attempt(
        db: Session,
        user_id: Optional[int],
        ip_address: Optional[str],
        user_agent: Optional[str],
        success: bool,
        failure_reason: Optional[str] = None,
    ):
        attempt = LoginAttempt(
            user_id=user_id,
            ip_address=ip_address,
            user_agent=user_agent,
            success=success,
            failure_reason=failure_reason,
        )
        db.add(attempt)
        db.commit()
