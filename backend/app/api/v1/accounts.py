from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.base import get_db
from app.schemas import TOTPAccountCreate, TOTPAccountResponse, TOTPAccountWithCode
from app.services.account_service import TOTPAccountService
from app.services.totp_service import TOTPService
from app.api.deps import get_current_user
from app.models import User

router = APIRouter(prefix="/accounts", tags=["TOTP Accounts"])


@router.get("/", response_model=List[TOTPAccountWithCode])
def get_accounts(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Get all TOTP accounts for current user with current codes"""
    accounts = TOTPAccountService.get_accounts_by_user(db, current_user.id)

    result = []
    for account in accounts:
        code, expires_at, remaining = TOTPService.generate_code(account.secret)
        result.append(
            TOTPAccountWithCode(
                id=account.id,
                issuer=account.issuer,
                account_name=account.account_name,
                created_at=account.created_at,
                code=code,
                remaining_seconds=remaining,
            )
        )

    return result


@router.post(
    "/", response_model=TOTPAccountResponse, status_code=status.HTTP_201_CREATED
)
def create_account(
    account_data: TOTPAccountCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add a new TOTP account"""
    account = TOTPAccountService.create_account(db, current_user.id, account_data)
    return account


@router.delete("/{account_id}")
def delete_account(
    account_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a TOTP account"""
    success = TOTPAccountService.delete_account(db, account_id, current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Account not found"
        )
    return {"message": "Account deleted successfully"}
