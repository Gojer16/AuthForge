from sqlalchemy.orm import Session
from typing import List

from app.models import TOTPAccount, User
from app.schemas import TOTPAccountCreate


class TOTPAccountService:
    """Manage user's TOTP accounts (for authenticator functionality)"""

    @staticmethod
    def get_accounts_by_user(db: Session, user_id: int) -> List[TOTPAccount]:
        return db.query(TOTPAccount).filter(TOTPAccount.user_id == user_id).all()

    @staticmethod
    def get_account_by_id(db: Session, account_id: int, user_id: int) -> TOTPAccount:
        return (
            db.query(TOTPAccount)
            .filter(TOTPAccount.id == account_id, TOTPAccount.user_id == user_id)
            .first()
        )

    @staticmethod
    def create_account(
        db: Session, user_id: int, account_data: TOTPAccountCreate
    ) -> TOTPAccount:
        db_account = TOTPAccount(
            user_id=user_id,
            issuer=account_data.issuer,
            account_name=account_data.account_name,
            secret=account_data.secret,
        )
        db.add(db_account)
        db.commit()
        db.refresh(db_account)
        return db_account

    @staticmethod
    def delete_account(db: Session, account_id: int, user_id: int) -> bool:
        account = TOTPAccountService.get_account_by_id(db, account_id, user_id)
        if account:
            db.delete(account)
            db.commit()
            return True
        return False
