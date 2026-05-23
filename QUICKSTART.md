# SentinelML - Quick Start Guide

Get SentinelML running in production in under 15 minutes.

## Prerequisites

- Docker Engine 20.10+ or Docker Desktop
- Docker Compose 2.0+
- 4GB RAM minimum
- 20GB free disk space
- Terminal/Command line access

**Check prerequisites:**
```bash
docker --version      # Should show Docker 20.10+
docker compose version # Should show Docker Compose 2.0+
```

---

## Step 1: Clone or Navigate to Project

```bash
cd /Users/armaanmulani/Desktop/SentinelML
```

---

## Step 2: Generate Secure Environment Configuration

```bash
chmod +x scripts/setup-env.sh
./scripts/setup-env.sh production
```

This creates `.env.production` with:
- ✅ Random JWT secret (32 chars)
- ✅ Strong database password (24 chars)
- ✅ All required environment variables
- ✅ Sensible defaults for all settings

---

## Step 3: ⚠️ UPDATE REQUIRED: Customize Environment

**EDIT THIS FILE:** `.env.production`

```bash
vim .env.production
```

### Lines You MUST Replace:

#### Line: BACKEND_CORS_ORIGINS
**BEFORE:**
```
BACKEND_CORS_ORIGINS=http://localhost:3000,http://localhost
```

**REPLACE WITH YOUR DOMAIN:**
```
BACKEND_CORS_ORIGINS=https://your-domain.com,https://app.your-domain.com
```
> ⚠️ Never use `*` in production - always specify exact domains

#### Line: GEMINI_API_KEY
**BEFORE:**
```
GEMINI_API_KEY=
```

**REPLACE WITH YOUR KEY:**
```
GEMINI_API_KEY=your-google-generative-ai-api-key-here
```
> Get from: https://makersuite.google.com/app/apikey
> If you don't have this, leave empty (AI features will be disabled)

#### Line: POSTGRES_HOST (if using external database)
**BEFORE:**
```
POSTGRES_HOST=postgres
```

**REPLACE WITH YOUR DATABASE:**
```
POSTGRES_HOST=prod-db.yourcompany.internal
```
> Only change if NOT using Docker Compose PostgreSQL

#### Line: REDIS_URL (if using external cache)
**BEFORE:**
```
REDIS_URL=redis://redis:6379/0
```

**REPLACE WITH YOUR REDIS:**
```
REDIS_URL=redis://prod-redis.yourcompany.internal:6379/0
```
> Only change if NOT using Docker Compose Redis

#### Lines: SMTP Settings (for email alerts)
**BEFORE:**
```
SMTP_HOST=
SMTP_PORT=587
SMTP_USERNAME=
SMTP_PASSWORD=
SMTP_FROM_ADDRESS=alerts@sentinelml.local
ALERT_RECIPIENTS=
```

**REPLACE WITH YOUR EMAIL SERVICE:**
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-specific-password
SMTP_FROM_ADDRESS=alerts@your-domain.com
ALERT_RECIPIENTS=ops-team@your-domain.com,security@your-domain.com
```
> Examples: Gmail, SendGrid, AWS SES, Microsoft Exchange
> Leave empty to disable email alerts

### Lines That Are OPTIONAL:

These have good defaults but can be customized:

```
UPLOAD_MAX_BYTES=26214400        # Default: 25MB - increase for larger uploads
AUTOMATION_RETRAIN_CRON=0 2 * * * # Default: 2 AM daily - adjust timing
AUTOMATION_REPORT_CRON=0 4 * * *   # Default: 4 AM daily - adjust timing
AUTOMATION_MONITOR_CRON=*/15 * * * # Default: every 15 min - adjust frequency
```

### Verify Your Changes:

```bash
# Check critical variables are set
grep "BACKEND_CORS_ORIGINS\|GEMINI_API_KEY\|POSTGRES_PASSWORD" .env.production

# Should show your custom values (except passwords)
```

---

## Step 4: Deploy Everything

```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh production deploy
```

This script automatically:
1. ✅ Validates your environment configuration
2. 💾 Backs up any existing database
3. 📦 Builds Docker images (takes 3-5 minutes first time)
4. 🔥 Starts all 6 services
5. 📝 Runs database migrations
6. 💚 Verifies health checks pass

**Expected Output:**
```
🚀 SentinelML Deployment Script
Environment: production
Action: deploy

🔍 Validating environment configuration...
✅ Environment validation passed

📦 Building Docker images...
[... Docker build output ...]
✅ Images built successfully

🔥 Starting services...
[... Docker Compose output ...]
✅ Services started

📝 Running database migrations...
[... Migration output ...]
✅ Migrations completed

💚 Running health checks...
✅ Backend health check passed

🎉 Deployment completed successfully!
Dashboard: http://localhost
API: http://localhost/api/v1
```

**If deployment fails:**
```bash
# Check what went wrong
docker compose -f docker-compose.prod.yml logs

# Validate configuration
./scripts/deploy.sh production validate

# Try again
./scripts/deploy.sh production deploy
```

---

## Step 5: ✅ Verify Everything is Running

```bash
# Check all services are running
docker compose -f docker-compose.prod.yml ps
```

Expected output:
```
NAME                    STATUS
sentinelml-postgres     Up (healthy)
sentinelml-redis        Up (healthy)
sentinelml-backend      Up (healthy)
sentinelml-celery-worker Up
sentinelml-celery-beat   Up
sentinelml-frontend      Up
```

```bash
# Test API health endpoint
curl -s http://localhost:8000/api/v1/health | jq .
```

Expected output:
```json
{
  "status": "healthy",
  "timestamp": "2026-05-13T22:30:00Z",
  "version": "1.0.0",
  "database": {
    "status": "healthy",
    "latency_ms": 5
  },
  "redis": {
    "status": "healthy",
    "latency_ms": 2
  },
  "uptime_seconds": 300
}
```

```bash
# Test frontend is serving
curl -s http://localhost | head -20
```

Should show HTML starting with `<!DOCTYPE html>`

---

## Step 6: Access Your Deployment

| Service | URL | Purpose |
|---------|-----|---------|
| **Dashboard** | http://localhost | Web UI (frontend) |
| **API Docs** | http://localhost:8000/docs | Interactive API documentation |
| **Health Check** | http://localhost:8000/api/v1/health | Service status |
| **API Base** | http://localhost/api/v1 | API endpoints |

---

## Step 7: ⚠️ IMPORTANT: Production Checklist

Before allowing users to access, complete these security steps:

- [ ] Change default JWT_SECRET_KEY manually (auto-generated is good but rotate monthly)
- [ ] Change POSTGRES_PASSWORD manually (auto-generated is good but document securely)
- [ ] Enable HTTPS at load balancer (Nginx already configured for it)
- [ ] Set up database backups (cron job)
- [ ] Configure monitoring and alerting
- [ ] Test disaster recovery (restore from backup)
- [ ] Review SECURITY.md for hardening steps
- [ ] Set up log aggregation

**Run the security checklist:**
```bash
cat docs/PRODUCTION_CHECKLIST.md
```

---

## Common Operations

### View Logs

```bash
# All services
docker compose -f docker-compose.prod.yml logs -f

# Specific service
docker compose -f docker-compose.prod.yml logs -f backend

# Last 50 lines
docker compose -f docker-compose.prod.yml logs --tail=50 backend
```

### Database Backup

```bash
# Manual backup
./scripts/deploy.sh production backup

# Backups stored in: ./backups/sentinelml_YYYYMMDD_HHMMSS.sql
```

### Restart a Service

```bash
# Restart backend
docker compose -f docker-compose.prod.yml restart backend

# Check it's healthy
./scripts/deploy.sh production health
```

### Stop Everything

```bash
./scripts/deploy.sh production stop
```

### Start Again

```bash
./scripts/deploy.sh production start
```

---

## Troubleshooting

### Services Won't Start

**Problem:** Services keep restarting or won't stay up

```bash
# Check logs for errors
docker compose -f docker-compose.prod.yml logs backend

# Verify environment is valid
./scripts/deploy.sh production validate

# Check Docker has enough resources
docker system df
```

**Solution:**
- Verify all `REPLACE` lines were updated correctly
- Ensure Docker has 4GB+ available RAM
- Check disk space: `df -h`
- Re-run deployment: `./scripts/deploy.sh production deploy`

### Database Connection Failed

**Problem:** Backend can't connect to PostgreSQL

```bash
# Check database is running
docker compose -f docker-compose.prod.yml ps postgres

# Test connection directly
docker exec sentinelml-postgres psql -U sentinelml sentinelml -c "SELECT 1"
```

**Solution:**
- Verify POSTGRES_PASSWORD is set in .env.production
- Check DATABASE_URL matches your setup
- Ensure database service is healthy: `docker compose -f docker-compose.prod.yml ps`

### API Returns 500 Errors

**Problem:** API requests fail with 500 error

```bash
# Check backend logs
docker compose -f docker-compose.prod.yml logs -f backend

# Check Redis is accessible
docker exec sentinelml-redis redis-cli ping

# Check database
docker exec sentinelml-postgres pg_isready
```

**Solution:**
- Verify Redis is running
- Verify PostgreSQL is running
- Check GEMINI_API_KEY is set (if using AI features)
- Review logs for specific error

### Frontend Shows Blank Page

**Problem:** Browser shows empty page

```bash
# Check frontend is serving files
curl http://localhost/

# Check for errors in browser console (F12)
# Check frontend logs
docker compose -f docker-compose.prod.yml logs frontend
```

**Solution:**
- Verify VITE_API_BASE_URL in .env.production
- Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
- Restart frontend: `docker compose -f docker-compose.prod.yml restart frontend`

---

## Environment Customization Reference

### For Local Development

Use `.env.development` instead:
```bash
./scripts/setup-env.sh development
./scripts/deploy.sh development deploy
```

### For Staging

Use `.env.staging`:
```bash
./scripts/setup-env.sh staging
# Customize .env.staging for staging environment
./scripts/deploy.sh staging deploy
```

### For Multiple Environments

Each environment has its own config:
```
.env.production   # Live production
.env.staging      # Staging/QA environment
.env.development  # Local development
```

Switch between them:
```bash
./scripts/deploy.sh production logs    # Prod logs
./scripts/deploy.sh staging logs       # Staging logs
```

---

## File Structure Reference

After deployment, you'll have:

```
.env.production              # ⭐ Your environment config (CREATED BY YOU)
docker-compose.prod.yml      # Service orchestration
scripts/
  ├── deploy.sh             # Main deployment script
  ├── setup-env.sh          # Environment generator
  └── README.md             # Scripts documentation
docs/
  ├── DEPLOYMENT.md         # Detailed deployment guide
  ├── ENVIRONMENT.md        # 40+ environment variables
  ├── SECURITY.md           # Security best practices
  ├── OPTIMIZATION.md       # Performance tuning
  └── PRODUCTION_CHECKLIST.md # Pre-deployment checks
backend/
  ├── Dockerfile.prod       # Backend container
  └── app/                  # Application code
frontend/
  ├── Dockerfile.prod       # Frontend container
  ├── nginx.conf            # Web server config
  └── src/                  # React application
```

---

## What's Running

After `./scripts/deploy.sh production deploy`, you have:

| Container | Purpose | Port | Data |
|-----------|---------|------|------|
| postgres | PostgreSQL database | 5432 | Users, predictions, data |
| redis | Cache & message broker | 6379 | Caching, Celery queues |
| backend | FastAPI API server | 8000 | Predictions, ML models |
| celery-worker | Background job processor | - | Trains models, generates reports |
| celery-beat | Task scheduler | - | Schedules periodic tasks |
| frontend | Nginx web server | 80 | React dashboard UI |

All connected through a private Docker network - only frontend (port 80) exposed to public.

---

## Monitoring

### Daily Checks

```bash
# Health status
curl http://localhost:8000/api/v1/health

# Service status
docker compose -f docker-compose.prod.yml ps

# Recent logs
docker compose -f docker-compose.prod.yml logs --tail=20
```

### Weekly Checks

```bash
# Backup was created
ls -lah backups/

# Database size
docker exec sentinelml-postgres psql -U sentinelml sentinelml -c "SELECT pg_size_pretty(pg_database_size('sentinelml'))"

# Resource usage
docker stats
```

---

## Security Notes

⚠️ **Critical:**
- Never commit `.env.production` to Git
- Rotate secrets quarterly
- Use HTTPS in production (configure at load balancer)
- Keep Docker images updated
- Monitor logs for suspicious activity
- Regular backups to separate storage

✅ **Already Configured:**
- Non-root container users
- Health checks
- CORS validation
- JWT authentication
- Database access logging
- Network isolation

---

## Next Steps

1. ✅ **Completed:** Deployment is running
2. 📖 **Read:** [docs/SECURITY.md](docs/SECURITY.md) for hardening
3. 📊 **Monitor:** Set up monitoring and alerting
4. 💾 **Backup:** Configure automated backups
5. 📈 **Scale:** Use [docs/OPTIMIZATION.md](docs/OPTIMIZATION.md) for tuning

---

## Support

**For issues:**
1. Check logs: `docker compose -f docker-compose.prod.yml logs`
2. Verify config: `./scripts/deploy.sh production validate`
3. Review docs: `docs/DEPLOYMENT.md`
4. Health check: `curl http://localhost:8000/api/v1/health`

**Documentation:**
- Quick start: This file
- Detailed deployment: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- Security: [docs/SECURITY.md](docs/SECURITY.md)
- Performance: [docs/OPTIMIZATION.md](docs/OPTIMIZATION.md)
- Checklist: [docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md)

---

**You're ready!** 🚀 Your SentinelML deployment is now live.

See `PRODUCTION.md` for comprehensive overview or `docs/DEPLOYMENT.md` for detailed reference.
