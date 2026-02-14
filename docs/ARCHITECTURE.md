# Architecture Documentation

## System Overview

CopyGoogleAuth is a full-stack TOTP authenticator implementation consisting of:
- **Backend**: FastAPI (Python) with PostgreSQL
- **Frontend**: React + TypeScript + Tailwind CSS
- **Infrastructure**: Docker Compose for local development

## Data Flow

### 1. TOTP Code Generation
```
User (Browser)
    ↓ POST /api/v1/totp/generate?secret=XXX
Backend
    ↓ pyotp.TOTP(secret).now()
    ↓ Calculate expiration (30s window)
    ↓ Return {code, expires_at, remaining_seconds}
User (Display)
    ↓ Countdown timer updates UI
```

### 2. User Registration with 2FA
```
1. User registers (POST /auth/register)
   ↓ Password hashed with bcrypt
   ↓ User stored in PostgreSQL

2. User initiates 2FA setup (GET /auth/2fa/setup)
   ↓ Generate random Base32 secret
   ↓ Create provisioning URI
   ↓ Generate QR code
   ↓ Return {secret, qr_code, manual_key}

3. User verifies 2FA (POST /auth/2fa/verify)
   ↓ Validate code against secret
   ↓ Store secret in user record
   ↓ Enable 2FA flag

4. Future logins
   ↓ POST /auth/login (returns temp token)
   ↓ POST /auth/login/2fa (verify code)
   ↓ Issue JWT access + refresh tokens
```

### 3. Clock Sync Detection
```
User submits 2+ consecutive codes
    ↓ POST /api/v1/totp/sync
Backend searches for time offset
    ↓ Try offsets from -10 to +10 steps
    ↓ Find offset matching consecutive codes
    ↓ Calculate drift and adjusted window
    ↓ Return {drift_detected, offset, window}
```

## Database Schema

### Users Table
```sql
users:
  - id: INTEGER PRIMARY KEY
  - username: VARCHAR(255) UNIQUE
  - email: VARCHAR(255) UNIQUE
  - hashed_password: VARCHAR(255)
  - is_active: BOOLEAN DEFAULT true
  - is_2fa_enabled: BOOLEAN DEFAULT false
  - totp_secret: VARCHAR(255) NULLABLE
  - time_offset_seconds: INTEGER DEFAULT 0
  - created_at: TIMESTAMP
  - updated_at: TIMESTAMP
```

### TOTP Accounts Table
```sql
totp_accounts:
  - id: INTEGER PRIMARY KEY
  - user_id: INTEGER FOREIGN KEY
  - issuer: VARCHAR(255) NULLABLE
  - account_name: VARCHAR(255)
  - secret: VARCHAR(255)
  - algorithm: VARCHAR(10) DEFAULT 'SHA1'
  - digits: INTEGER DEFAULT 6
  - period: INTEGER DEFAULT 30
  - created_at: TIMESTAMP
```

### Login Attempts Table
```sql
login_attempts:
  - id: INTEGER PRIMARY KEY
  - user_id: INTEGER FOREIGN KEY NULLABLE
  - ip_address: VARCHAR(45)
  - user_agent: TEXT
  - success: BOOLEAN
  - failure_reason: VARCHAR(255)
  - created_at: TIMESTAMP
```

## Security Architecture

### Authentication Flow
```
1. Client sends credentials
2. Server validates with bcrypt
3. If 2FA enabled:
   a. Return temp JWT with 2fa_pending flag
   b. Client sends TOTP code
   c. Server validates with pyotp
   d. Issue full JWT on success
4. If no 2FA:
   a. Issue access + refresh tokens immediately
```

### JWT Token Structure
```json
{
  "sub": 123,           // User ID
  "exp": 1234567890,    // Expiration
  "2fa_pending": false  // 2FA completion flag
}
```

### Password Security
- **Hashing Algorithm**: bcrypt
- **Salt Rounds**: 12 (configurable)
- **Storage**: Never store plaintext

## API Design

### RESTful Endpoints
All endpoints follow REST conventions:
- `GET` - Retrieve data
- `POST` - Create resources
- `DELETE` - Remove resources

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

### Error Handling
HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden (2FA pending)
- `404` - Not Found
- `500` - Server Error

## Frontend Architecture

### Component Hierarchy
```
App
├── Layout
│   ├── Header (Menu, Logo)
│   └── Navigation
├── Routes
│   ├── Home
│   │   ├── TOTPCode (multiple)
│   │   ├── AddAccount
│   │   └── TOTPVerify
│   ├── Login
│   ├── Register
│   ├── Profile
│   │   └── QRCode (2FA setup)
│   ├── QRClone
│   │   └── QRScanner
│   └── ClockSync
```

### State Management
- **Zustand**: Global auth state
- **React State**: Local component state
- **React Query** (future): Server state caching

### Custom Hooks
- `useAuth`: Authentication state and actions
- `useTOTP`: TOTP code generation with auto-refresh
- `useCountdown`: Timer for code expiration

## Deployment Architecture

### Docker Services
```yaml
services:
  db: PostgreSQL 15
  backend: FastAPI (port 8000)
  frontend: React dev server (port 3000)
```

### Production Considerations
1. **Load Balancer**: Nginx/Traefik
2. **SSL/TLS**: Let's Encrypt
3. **Database**: Managed PostgreSQL
4. **Static Files**: CDN for frontend build
5. **Monitoring**: Prometheus + Grafana
6. **Logging**: Structured JSON logging

## Performance Optimizations

### Backend
- Database connection pooling
- Pydantic model caching
- Async endpoints where possible

### Frontend
- Code splitting per route
- Lazy loading for heavy components
- Image optimization
- Service worker for offline support

## Monitoring & Observability

### Metrics to Track
- TOTP generation latency
- Login success/failure rates
- 2FA adoption rate
- Clock drift frequency

### Logging
- Request/response logging
- Security events (login attempts)
- Error tracking with Sentry

## Future Enhancements

1. **Hardware Security Keys**: WebAuthn/FIDO2 support
2. **Backup Codes**: Single-use recovery codes
3. **Push Notifications**: Mobile app integration
4. **Rate Limiting**: Redis-based throttling
5. **Audit Logging**: Comprehensive security audit trail