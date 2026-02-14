from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
import base64

from app.db.base import get_db
from app.schemas import QRDecodeRequest, QRDecodeResponse
from app.services.totp_service import QRService

router = APIRouter(prefix="/qr", tags=["QR Code"])


@router.post("/decode", response_model=QRDecodeResponse)
def decode_qr(request: QRDecodeRequest, db: Session = Depends(get_db)):
    """
    Mini Project #4: QR Cloner

    Decodes a QR code image and extracts TOTP parameters.
    WARNING: This demonstrates why QR codes must be kept secret!

    Supports:
    - Camera capture (base64 image)
    - File upload
    - Direct provisioning URI input
    """
    try:
        # Check if it's a direct provisioning URI
        if request.image_data.startswith("otpauth://"):
            result = QRService.parse_provisioning_uri(request.image_data)
            return QRDecodeResponse(
                success=True, **result, message="Successfully parsed provisioning URI"
            )

        # Try to decode as QR image
        # Note: Requires additional dependencies (pyzbar)
        # For now, we'll extract from data URI if provided

        raise NotImplementedError(
            "QR image decoding requires 'pyzbar' library. "
            "Please provide the provisioning URI directly (otpauth://...)"
        )

    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/decode-file", response_model=QRDecodeResponse)
def decode_qr_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Decode QR code from uploaded image file"""
    try:
        contents = file.read()
        image_data = base64.b64encode(contents).decode()

        # Would use QRService.decode_qr_code here with pyzbar
        raise NotImplementedError(
            "QR image decoding requires 'pyzbar' library. "
            "Install with: pip install pyzbar zbar-py"
        )

    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/generate")
def generate_qr(provisioning_uri: str, db: Session = Depends(get_db)):
    """Generate QR code from provisioning URI"""
    try:
        qr_code = QRService.generate_qr_code(provisioning_uri)
        return {"qr_code": qr_code}
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
