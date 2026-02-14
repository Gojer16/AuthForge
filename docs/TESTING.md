# Testing Documentation

## Test Structure

```
backend/tests/
├── conftest.py          # Pytest fixtures and configuration
├── test_totp.py         # TOTP functionality tests
├── test_auth.py         # Authentication tests
└── __init__.py
```

## Running Tests

### All Tests
```bash
cd backend
pytest
```

### Specific Test File
```bash
pytest tests/test_totp.py
```

### With Coverage
```bash
pytest --cov=app tests/ --cov-report=html
```

### Verbose Output
```bash
pytest -v
```

## Test Categories

### Unit Tests

Test individual functions in isolation:

```python
def test_generate_code():
    """Test TOTP code generation"""
    secret = pyotp.random_base32()
    code, expires_at, remaining = TOTPService.generate_code(secret)
    
    assert len(code) == 6
    assert code.isdigit()
    assert expires_at > datetime.now().timestamp()
```

### Integration Tests

Test API endpoints with database:

```python
def test_login_user(client, test_user):
    """Test complete login flow"""
    response = client.post("/api/v1/auth/login", json={
        "username": "testuser",
        "password": "testpassword123"
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
```

### Security Tests

Test security mechanisms:

```python
def test_password_hashing():
    """Ensure passwords are properly hashed"""
    password = "testpassword"
    hashed = get_password_hash(password)
    
    assert hashed != password
    assert hashed.startswith("$2b$")
    assert verify_password(password, hashed)
```

## Test Fixtures

### Database Fixture
```python
@pytest.fixture(scope="function")
def client():
    # Create fresh database for each test
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as c:
        yield c
    Base.metadata.drop_all(bind=engine)
```

### User Fixture
```python
@pytest.fixture
def test_user(client):
    """Create a test user"""
    response = client.post("/api/v1/auth/register", json={
        "username": "testuser",
        "email": "test@example.com",
        "password": "testpassword123"
    })
    return response.json()
```

## Manual Testing Procedures

### TOTP Code Verification

1. **Generate Code**
   ```bash
   curl "http://localhost:8000/api/v1/totp/generate?secret=JBSWY3DPEHPK3PXP"
   ```

2. **Verify Code**
   ```bash
   curl -X POST http://localhost:8000/api/v1/totp/verify \
     -H "Content-Type: application/json" \
     -d '{"code": "123456", "secret": "JBSWY3DPEHPK3PXP", "window": 1}'
   ```

3. **Expected Results**
   - Valid current code: `{"valid": true, "window_used": 0}`
   - Invalid code: `{"valid": false, "window_used": null}`
   - Previous window code: `{"valid": true, "window_used": -1}`

### 2FA Flow Testing

1. **Register User**
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/register \
     -H "Content-Type: application/json" \
     -d '{"username": "test", "email": "test@test.com", "password": "testpass123"}'
   ```

2. **Login (before 2FA)**
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username": "test", "password": "testpass123"}'
   ```

3. **Setup 2FA** (use token from step 2)
   ```bash
   curl -X GET http://localhost:8000/api/v1/auth/2fa/setup \
     -H "Authorization: Bearer <token>"
   ```

4. **Enable 2FA** (use secret from step 3)
   ```bash
   curl -X POST "http://localhost:8000/api/v1/auth/2fa/verify?secret=<secret>" \
     -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{"code": "<totp_code>"}'
   ```

5. **Login with 2FA**
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/login/2fa \
     -H "Content-Type: application/json" \
     -d '{"username": "test", "password": "testpass123", "totp_code": "<code>"}'
   ```

## Performance Testing

### Load Testing with Locust

Install Locust:
```bash
pip install locust
```

Create `locustfile.py`:
```python
from locust import HttpUser, task, between

class TOTPUser(HttpUser):
    wait_time = between(1, 3)
    
    @task
    def generate_code(self):
        self.client.get("/api/v1/totp/generate?secret=JBSWY3DPEHPK3PXP")
    
    @task
    def verify_code(self):
        self.client.post("/api/v1/totp/verify", json={
            "code": "123456",
            "secret": "JBSWY3DPEHPK3PXP",
            "window": 1
        })
```

Run load test:
```bash
locust -f locustfile.py --host=http://localhost:8000
```

## Security Testing

### Penetration Testing Checklist

- [ ] SQL Injection attempts on all endpoints
- [ ] XSS attempts in user inputs
- [ ] JWT token manipulation
- [ ] Rate limiting bypass attempts
- [ ] Unauthorized access attempts
- [ ] Password brute force resistance
- [ ] Session fixation attempts

### SQL Injection Test
```bash
# Should return 422 validation error, not 500 server error
curl "http://localhost:8000/api/v1/totp/generate?secret='; DROP TABLE users; --"
```

### XSS Test
```bash
# Should sanitize input
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "<script>alert(1)</script>", "email": "test@test.com", "password": "testpass123"}'
```

## Continuous Integration

### GitHub Actions

Create `.github/workflows/test.yml`:
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: test_db
        ports:
          - 5432:5432
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Set up Python
      uses: actions/setup-python@v2
      with:
        python-version: '3.11'
    
    - name: Install dependencies
      run: |
        cd backend
        pip install -r requirements.txt
    
    - name: Run tests
      run: |
        cd backend
        pytest --cov=app tests/
      env:
        DATABASE_URL: postgresql://test:test@localhost:5432/test_db
```

## Test Data

### Valid Test Secrets
```
JBSWY3DPEHPK3PXP
JBSWY3DPEHPK3PXQ
JBSWY3DPEHPK3PXR
```

### Sample Provisioning URIs
```
otpauth://totp/GitHub:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=GitHub
otpauth://totp/Google:user@gmail.com?secret=JBSWY3DPEHPK3PXQ&issuer=Google
```

## Debugging Failed Tests

### Enable Verbose Logging
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Database State Inspection
```python
# Add to test
from app.db.base import SessionLocal
db = SessionLocal()
users = db.query(User).all()
print(f"Users in DB: {users}")
```

### API Response Inspection
```python
response = client.post("/api/v1/auth/login", json={...})
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
```

## Coverage Reports

Generate and view coverage:
```bash
pytest --cov=app --cov-report=html tests/
open htmlcov/index.html
```

Coverage targets:
- Overall: > 80%
- Critical paths: > 90%
- Auth module: > 95%