# SentinelML Security Best Practices

## Overview

This guide outlines security best practices for deploying and operating SentinelML in production environments.

## 1. Secrets & Credentials Management

### JWT Secret Generation

Generate a cryptographically secure JWT secret:

```bash
# Python
python3 -c "import secrets; print(secrets.token_urlsafe(32))"

# OpenSSL
openssl rand -base64 32

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Requirements:**
- Minimum 32 characters
- Cryptographically random
- Unique per environment
- Never commit to version control
- Rotate periodically (quarterly recommended)

### Password Security

Strong password requirements:
- Minimum 20 characters
- Mix of upper/lowercase letters
- Numbers and special characters (!@#$%^&*)
- No dictionary words
- Unique per instance

Generate secure passwords:
```bash
python3 -c "import secrets, string; chars = string.ascii_letters + string.digits + '!@#$%^&*'; print(''.join(secrets.choice(chars) for _ in range(24)))"
```

### Secrets Storage

**DO NOT:**
- Commit `.env` files to Git
- Log sensitive values
- Share secrets via email/chat
- Hardcode secrets in source code

**DO:**
- Use environment variables
- Store in secret managers:
  - AWS Secrets Manager
  - Azure Key Vault
  - HashiCorp Vault
  - 1Password for Teams
- Rotate secrets regularly
- Audit access logs
- Use IAM policies for access control

### Environment Variables Per Service

Store all sensitive configuration in environment variables:
```bash
# Secrets
JWT_SECRET_KEY
POSTGRES_PASSWORD
GEMINI_API_KEY
SMTP_PASSWORD

# Configuration (safe to log)
APP_ENV
DATABASE_URL
REDIS_URL
BACKEND_CORS_ORIGINS
```

## 2. Database Security

### PostgreSQL Hardening

```yaml
# docker-compose.prod.yml
postgres:
  environment:
    POSTGRES_PASSWORD: <strong_password>  # 20+ chars
  
  # Connection security
  command:
    - "-c"
    - "ssl=on"
    - "-c"
    - "ssl_cert_file=/etc/ssl/certs/server.crt"
    - "-c"
    - "ssl_key_file=/etc/ssl/private/server.key"
```

### Access Control

```sql
-- Create limited user for application
CREATE USER sentinelml_app WITH PASSWORD 'strong_password';

-- Grant minimal privileges
GRANT CONNECT ON DATABASE sentinelml TO sentinelml_app;
GRANT USAGE ON SCHEMA public TO sentinelml_app;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO sentinelml_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO sentinelml_app;

-- Revoke dangerous privileges
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE DROP ON DATABASE sentinelml FROM sentinelml_app;
```

### Connection Security

- Enable SSL/TLS for database connections
- Use connection pooling (PgBouncer)
- Set connection limits
- Enable query logging for audit
- Regular backups with encryption

## 3. API Security

### HTTPS/TLS

**Required in production:**
- Use HTTPS everywhere
- Valid SSL/TLS certificate
- Strong cipher suites
- TLS 1.2 minimum

**Nginx configuration:**
```nginx
server {
    listen 443 ssl http2;
    
    ssl_certificate /etc/ssl/certs/server.crt;
    ssl_certificate_key /etc/ssl/private/server.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
}
```

### CORS Configuration

```bash
# Allow specific origins only
BACKEND_CORS_ORIGINS=https://app.company.com,https://dashboard.company.com

# Never use wildcard in production
# BACKEND_CORS_ORIGINS=* # ❌ INSECURE
```

### Rate Limiting

Add to FastAPI middleware:
```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app = FastAPI()
app.state.limiter = limiter

@app.post("/api/v1/auth/login")
@limiter.limit("5/minute")
def login(request: Request, ...):
    # Rate limited to 5 requests per minute
    pass
```

### Input Validation

```python
from pydantic import Field, validator

class PredictionRequest(BaseModel):
    features: dict = Field(..., min_items=1)
    
    @validator('features')
    def validate_features(cls, v):
        if len(v) > 1000:  # Prevent abuse
            raise ValueError('Too many features')
        return v
```

### Authentication & Authorization

- Use strong authentication (JWT + refresh tokens)
- Implement role-based access control (RBAC)
- Validate every request
- Log authentication events
- Implement account lockout policies

## 4. Container Security

### Non-Root User

```dockerfile
# Already configured in Dockerfile.prod
RUN useradd -m -u 1001 sentinelml
USER sentinelml
```

### Image Scanning

```bash
# Scan for vulnerabilities
docker scan sentinelml-backend
trivy image sentinelml-backend
grype sentinelml-backend

# Auto-scan on build
docker build --output type=registry,push=true .
```

### Image Registry Security

- Use private registries
- Enable image signing
- Scan images regularly
- Tag images with metadata
- Use minimal base images (Alpine)

### Network Policies

```yaml
# docker-compose.prod.yml
networks:
  sentinelml-network:
    driver: bridge
    
services:
  backend:
    networks:
      - sentinelml-network  # Isolated network

  postgres:
    networks:
      - sentinelml-network  # Not exposed to host
```

## 5. Monitoring & Logging

### Centralized Logging

Setup structured JSON logging:
```python
# Already configured in backend/app/core/logging.py
{
    "timestamp": "2026-05-13T12:34:56Z",
    "level": "ERROR",
    "logger": "app.services.prediction",
    "message": "Prediction failed",
    "exception": "ValueError: Invalid feature",
    "user_id": 123
}
```

Send to external service:
- AWS CloudWatch
- Datadog
- New Relic
- ELK Stack
- Splunk

### Security Event Logging

Log and alert on:
- Failed authentication attempts
- Permission denied errors
- Configuration changes
- API rate limit exceeded
- Database connection failures
- External API errors

### Monitoring Alerts

```bash
# Alert on suspicious patterns
- Multiple failed logins from same IP
- Unusual data download volume
- API response time degradation
- Database slow queries
- Worker task failures
```

## 6. Dependency Management

### Keep Dependencies Updated

```bash
# Check for vulnerabilities
pip-audit

# Update dependencies
pip install --upgrade --upgrade-strategy eager -r requirements.txt

# Use lock files
pip freeze > requirements.lock
```

### Frontend Security

```bash
# Check npm vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Use exact versions in package.json
"react": "18.3.1"  # ✓
"react": "^18.0.0"  # ✗ Too broad
```

## 7. Infrastructure Security

### Network Architecture

```
Internet
   ↓
[Firewall/WAF]
   ↓
[Load Balancer - HTTPS only]
   ↓
[API Server (private network)]
   ↓
[Database (private network)]
   ↓
[Redis (private network)]
```

### Security Groups / Network Policies

```
PostgreSQL:   Access from backend only (port 5432)
Redis:        Access from backend/worker only (port 6379)
Backend:      Access from load balancer (port 8000)
Frontend:     Access from internet (port 80/443)
SSH:          Access from authorized IPs only
```

### Firewall Rules

```bash
# Allow HTTPS from anywhere
ufw allow 443/tcp

# Allow HTTP from anywhere (redirect to HTTPS)
ufw allow 80/tcp

# Allow SSH from specific IPs only
ufw allow from 203.0.113.0/24 to any port 22

# Block all other traffic
ufw default deny incoming
```

## 8. Backup & Disaster Recovery

### Regular Backups

```bash
# Daily automated backups
0 2 * * * /scripts/deploy.sh production backup

# Retain 30 days
find /backups -name "*.sql.gz" -mtime +30 -delete

# Test restore monthly
0 3 1 * * /scripts/test-restore.sh
```

### Backup Security

- Encrypt backups at rest
- Use separate storage location
- Verify backup integrity
- Test restore procedures
- Store off-site copies

## 9. Compliance & Auditing

### Audit Logging

Track:
- All data access
- Configuration changes
- User actions
- API calls
- System events

### Data Protection

- Encrypt sensitive data at rest
- Encrypt data in transit (TLS)
- Implement data retention policies
- Secure data deletion procedures
- GDPR/privacy compliance

### Access Auditing

```bash
# Export audit logs
docker exec sentinelml-postgres \
  psql -U sentinelml sentinelml \
  -c "SELECT * FROM audit_log WHERE timestamp > NOW() - INTERVAL '7 days'"
```

## 10. Incident Response

### Security Incident Plan

1. **Detect**: Monitoring and alerting
2. **Respond**: Isolate affected systems
3. **Investigate**: Root cause analysis
4. **Remediate**: Fix vulnerabilities
5. **Recover**: Restore from backups
6. **Document**: Post-incident review

### Emergency Access

- Maintain break-glass credentials
- Multi-person approval for emergency access
- Immediate audit log review
- Time-limited access grants

## Checklist: Pre-Production Security Review

- [ ] HTTPS/TLS enabled with valid certificate
- [ ] JWT_SECRET_KEY is cryptographically random (32+ chars)
- [ ] All database passwords are strong (20+ chars)
- [ ] CORS_ORIGINS is set to specific domains
- [ ] No `.env` file in version control
- [ ] Database connections use SSL/TLS
- [ ] Backup procedures tested and automated
- [ ] Logging configured and monitored
- [ ] Rate limiting implemented
- [ ] Authentication/authorization configured
- [ ] Non-root user in containers
- [ ] Network policies restrict access
- [ ] Security scanning enabled for dependencies
- [ ] Incident response plan documented
- [ ] Data protection measures implemented

## References

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- NIST Cybersecurity Framework: https://www.nist.gov/cyberframework
- PostgreSQL Security: https://www.postgresql.org/docs/current/sql-syntax.html
- Docker Security: https://docs.docker.com/engine/security/
- FastAPI Security: https://fastapi.tiangolo.com/tutorial/security/

## Support

For security issues, please follow responsible disclosure:
1. DO NOT open public issues for security vulnerabilities
2. Email security@company.com with details
3. Allow reasonable time for patch before disclosure
