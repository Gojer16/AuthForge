from fastapi import APIRouter

from app.api.v1 import totp, auth, qr, accounts

api_router = APIRouter()

api_router.include_router(totp.router)
api_router.include_router(auth.router)
api_router.include_router(qr.router)
api_router.include_router(accounts.router)
