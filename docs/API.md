# API Documentation

## Base URL
```
Local Development: http://localhost:8000/api/v1
Production: https://your-domain.com/api/v1
```

## Authentication

Most endpoints require Bearer token authentication:
```
Authorization: Bearer <access_token>
```

### Obtaining Tokens

**Login (without 2FA)**
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "user", "password": "pass"}'
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer"
}
```

**Login (with 2FA)**
1. Initial login returns temp token
2. Verify with TOTP code to get full token

## Endpoints

### Authentication

#### POST /auth/register
Register a new user.

**Request:**
```json
{
  "username": "string",
  "email": "user@example.com",
  "password": "string (min 8 chars)"
}
```

**Response:**
```json
{
  "id": 1,
  "username": "string",
  "email": "user@example.com",
  "is_active": true,
  "is_2fa_enabled": false,
  "created_at": "2024-01-01T00:00:00"
}
```

#### POST /auth/login
Authenticate user.

**Request:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response (no 2FA):**
```json
{
  "access_token": "string",
  "refresh_token": "string",
  "token_type": "bearer"
}
```

**Response (2FA required):**
```json
{
  "access_token": "temp_token_with_2fa_pending",
  "refresh_token": "",
  "token_type": "bearer"
}
```

#### POST /auth/login/2fa
Complete login with 2FA code.

**Request:**
```json
{
  "username": "string",
  "password": "string",
  "totp_code": "123456"
}
```

#### GET /auth/me
Get current user info (requires auth).

#### GET /auth/2fa/setup
Initiate 2FA setup (requires auth).

**Response:**
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qr_code_url": "data:image/png;base64,...",
  "provisioning_uri": "otpauth://totp/...",
  "manual_entry_key": "JBSWY3DPEHPK3PXP"
}
```

#### POST /auth/2fa/verify
Verify and enable 2FA.

**Request:**
```json
{
  "code": "123456"
}
```
Query params: `secret=<setup_secret>`

#### DELETE /auth/2fa
Disable 2FA (requires current code).

Query params: `code=<current_totp>`

### TOTP Operations

#### GET /totp/generate
Generate a TOTP code.

Query params:
- `secret` (required): Base32 encoded secret

**Response:**
```json
{
  "code": "123456",
  "expires_at": 1234567890,
  "remaining_seconds": 15,
  "period": 30
}
```

#### POST /totp/verify
Verify a TOTP code.

**Request:**
```json
{
  "code": "123456",
  "secret": "JBSWY3DPEHPK3PXP",
  "window": 1
}
```

**Response:**
```json
{
  "valid": true,
  "window_used": 0,
  "message": "Code is valid"
}
```

#### POST /totp/sync
Detect clock drift.

**Request:**
```json
{
  "codes": ["123456", "789012"]
}
```
Query params: `secret=<secret>`

**Response:**
```json
{
  "drift_detected": false,
  "offset_seconds": 0,
  "adjusted_window": 1,
  "message": "Clock is synchronized"
}
```

### TOTP Accounts

#### GET /accounts/
Get all user's TOTP accounts (requires auth).

**Response:**
```json
[
  {
    "id": 1,
    "issuer": "GitHub",
    "account_name": "user@example.com",
    "code": "123456",
    "remaining_seconds": 15,
    "created_at": "2024-01-01T00:00:00"
  }
]
```

#### POST /accounts/
Add a new TOTP account.

**Request:**
```json
{
  "issuer": "string (optional)",
  "account_name": "string",
  "secret": "string"
}
```

#### DELETE /accounts/{id}
Delete a TOTP account.

### QR Code

#### POST /qr/decode
Decode QR code or provisioning URI.

**Request:**
```json
{
  "image_data": "base64_encoded_image_or_otpauth_uri"
}
```

**Response:**
```json
{
  "success": true,
  "secret": "JBSWY3DPEHPK3PXP",
  "issuer": "GitHub",
  "account_name": "user@example.com",
  "algorithm": "SHA1",
  "digits": 6,
  "period": 30,
  "provisioning_uri": "otpauth://totp/...",
  "message": "Successfully decoded"
}
```

#### POST /qr/generate
Generate QR code from provisioning URI.

Query params: `provisioning_uri=<uri>`

**Response:**
```json
{
  "qr_code": "data:image/png;base64,..."
}
```

## Error Responses

All errors follow this format:
```json
{
  "detail": "Error message"
}
```

Common HTTP status codes:
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (2FA required, insufficient permissions)
- `404` - Not Found
- `422` - Validation Error
- `500` - Internal Server Error

## Rate Limiting

Currently not implemented. Recommended limits for production:
- Login: 5 attempts per minute per IP
- TOTP verification: 10 attempts per minute per secret
- Registration: 3 accounts per hour per IP

## Examples

### Complete 2FA Flow

```bash
# 1. Register
TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"testpass123"}' \
  | jq -r '.access_token')

# 2. Setup 2FA
SETUP=$(curl -s -X GET http://localhost:8000/api/v1/auth/2fa/setup \
  -H "Authorization: Bearer $TOKEN")

SECRET=$(echo $SETUP | jq -r '.secret')

# 3. Get code from authenticator (simulated)
CODE=$(python3 -c "import pyotp; print(pyotp.TOTP('$SECRET').now())")

# 4. Verify 2FA
curl -X POST "http://localhost:8000/api/v1/auth/2fa/verify?secret=$SECRET" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"code\": \"$CODE\"}"

# 5. Login with 2FA
TEMP_TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"testpass123"}' \
  | jq -r '.access_token')

# 6. Complete login with TOTP
curl -X POST http://localhost:8000/api/v1/auth/login/2fa \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"test\",\"password\":\"testpass123\",\"totp_code\":\"$CODE\"}"
```