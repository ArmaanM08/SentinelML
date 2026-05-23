"""
# SentinelML Environment Variable Configuration

## Required Environment Variables

### Application Settings
- APP_NAME: Application name (default: SentinelML)
- APP_ENV: Environment (development/staging/production, default: development)
- APP_DEBUG: Debug mode (true/false, default: true)

### Backend Configuration
- BACKEND_HOST: Bind address (default: 0.0.0.0)
- BACKEND_PORT: API port (default: 8000)
- BACKEND_CORS_ORIGINS: Comma-separated CORS origins (required for production)

### Database (PostgreSQL)
- POSTGRES_HOST: Database host (default: localhost)
- POSTGRES_PORT: Database port (default: 5432)
- POSTGRES_DB: Database name (default: sentinelml)
- POSTGRES_USER: Database user (default: sentinelml)
- POSTGRES_PASSWORD: Database password (MUST CHANGE in production)
- DATABASE_URL: Full connection string override

### Authentication
- JWT_SECRET_KEY: Secret key for JWT signing (MUST CHANGE in production - use strong random value)
- JWT_ALGORITHM: JWT algorithm (default: HS256)
- JWT_EXPIRATION_MINUTES: Token expiration time (default: 60)

### File Uploads
- UPLOAD_STORAGE_DIR: Local upload directory (default: storage/uploads)
- PROCESSED_STORAGE_DIR: Processed data directory (default: storage/processed)
- UPLOAD_MAX_BYTES: Max upload size in bytes (default: 26214400 = 25MB)

### AI/Gemini Integration
- GEMINI_API_KEY: Google Generative AI API key (required for AI features)
- GEMINI_MODEL: Model name (default: gemini-1.5-flash)
- GEMINI_TEMPERATURE: Temperature for generation (default: 0.4)
- GEMINI_CACHE_TTL_MINUTES: Cache TTL (default: 1440)

### Caching & Message Queue (Redis)
- REDIS_URL: Redis connection URL (default: redis://localhost:6379/0)
- REDIS_PORT: Redis port (default: 6379)

### Celery & Automation
- CELERY_BROKER_URL: Broker URL (default: REDIS_URL)
- CELERY_RESULT_BACKEND: Result backend (default: redis://localhost:6379/1)
- AUTOMATION_TIMEZONE: Timezone for schedules (default: UTC)
- AUTOMATION_RETRAIN_CRON: Retrain schedule (default: 0 2 * * * = 2 AM daily)
- AUTOMATION_REPORT_CRON: Report schedule (default: 0 4 * * * = 4 AM daily)
- AUTOMATION_MONITOR_CRON: Monitor schedule (default: */15 * * * * = every 15 minutes)
- AUTOMATION_ALERT_THRESHOLD: Anomaly threshold (default: 0.75)

### Email Notifications
- SMTP_HOST: SMTP server address (required for alerts)
- SMTP_PORT: SMTP port (default: 587)
- SMTP_USERNAME: SMTP username
- SMTP_PASSWORD: SMTP password
- SMTP_FROM_ADDRESS: Sender email (default: alerts@sentinelml.local)
- ALERT_RECIPIENTS: Comma-separated alert email addresses

### Frontend
- VITE_API_BASE_URL: Backend API URL (default: http://localhost:8000/api/v1)
- FRONTEND_PORT: Frontend port (default: 80)

## Production Deployment Checklist

### Security
- [ ] Set APP_DEBUG=false
- [ ] Generate new JWT_SECRET_KEY with: python -c \"import secrets; print(secrets.token_urlsafe(32))\"
- [ ] Use strong POSTGRES_PASSWORD (20+ chars, mix of upper/lower/numbers/symbols)
- [ ] Set BACKEND_CORS_ORIGINS to exact frontend domain (not *)
- [ ] Enable HTTPS/TLS at load balancer
- [ ] Rotate secrets regularly

### Performance
- [ ] Set appropriate UPLOAD_MAX_BYTES for your workload
- [ ] Configure Celery worker concurrency based on CPU cores
- [ ] Set up PostgreSQL connection pooling
- [ ] Enable Redis persistence (AOF or RDB)
- [ ] Use SSD storage for PostgreSQL data

### Monitoring & Alerts
- [ ] Configure SMTP for email alerts
- [ ] Set ALERT_RECIPIENTS to ops team
- [ ] Enable application logging to external service
- [ ] Set up database backups
- [ ] Configure health check monitoring

### Data Management
- [ ] Configure database backups (daily recommended)
- [ ] Set up log aggregation
- [ ] Enable audit logging
- [ ] Plan storage retention policies
- [ ] Set up disaster recovery procedures

## Example Production .env File

```
APP_NAME=SentinelML
APP_ENV=production
APP_DEBUG=false
BACKEND_CORS_ORIGINS=https://dashboard.example.com,https://app.example.com
BACKEND_PORT=8000

POSTGRES_HOST=prod-db.internal
POSTGRES_PORT=5432
POSTGRES_DB=sentinelml_prod
POSTGRES_USER=sentinelml_app
POSTGRES_PASSWORD=<generate-secure-password>
DATABASE_URL=postgresql+psycopg://sentinelml_app:<password>@prod-db.internal:5432/sentinelml_prod

JWT_SECRET_KEY=<generate-with-secrets.token_urlsafe(32)>
JWT_EXPIRATION_MINUTES=120

UPLOAD_MAX_BYTES=52428800
UPLOAD_STORAGE_DIR=/mnt/data/uploads
PROCESSED_STORAGE_DIR=/mnt/data/processed

GEMINI_API_KEY=<your-gemini-api-key>
GEMINI_MODEL=gemini-1.5-pro
GEMINI_TEMPERATURE=0.3

REDIS_URL=redis://prod-redis.internal:6379/0
CELERY_BROKER_URL=redis://prod-redis.internal:6379/0
CELERY_RESULT_BACKEND=redis://prod-redis.internal:6379/1

AUTOMATION_RETRAIN_CRON=0 3 * * 0
AUTOMATION_REPORT_CRON=0 5 * * *
AUTOMATION_MONITOR_CRON=*/30 * * * *

SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USERNAME=apikey
SMTP_PASSWORD=<sendgrid-api-key>
SMTP_FROM_ADDRESS=alerts@company.com
ALERT_RECIPIENTS=ops-team@company.com,security@company.com

VITE_API_BASE_URL=https://api.example.com/api/v1
FRONTEND_PORT=80
```

## Deployment Platforms

### Render (Recommended)
- Use PostgreSQL managed database
- Use Redis managed cache
- Deploy backend as Web Service
- Deploy worker as Background Job
- Deploy frontend as Static Site

### Vercel (Frontend Only)
- Deploy frontend built app
- Use external backend API

### AWS
- Use RDS for PostgreSQL
- Use ElastiCache for Redis
- Use ECS/EKS for containers
- Use S3 for storage

### Azure
- Use Azure Database for PostgreSQL
- Use Azure Cache for Redis
- Use Container Instances or App Service
- Use Blob Storage
"""

# Environment configuration reference
