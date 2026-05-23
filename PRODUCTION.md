# SentinelML Production Deployment

Complete production-ready deployment infrastructure for SentinelML analytics platform.

## Quick Start

### 1. Generate Environment

```bash
chmod +x scripts/setup-env.sh scripts/deploy.sh
./scripts/setup-env.sh production
vim .env.production  # Review and customize
```

### 2. Deploy

```bash
./scripts/deploy.sh production deploy
```

### 3. Verify

```bash
# Check services running
docker compose -f docker-compose.prod.yml ps

# Test API
curl http://localhost:8000/api/v1/health

# View logs
docker compose -f docker-compose.prod.yml logs -f
```

## Architecture Overview

```
Internet/Users
    ↓
[Nginx Frontend - Port 80/443]
    ├─→ [Static Assets] (React app)
    └─→ [API Proxy] → Backend API
              ↓
    [FastAPI Backend - Port 8000]
         ├→ [PostgreSQL] - Data storage
         ├→ [Redis] - Cache & message queue
         └→ [Celery Workers] - Background jobs
              ├→ Model training
              ├→ Report generation
              └→ Predictions & monitoring
```

## Production Infrastructure

### Services

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| **Frontend** | Nginx 1.27-alpine | 80 | Web UI, reverse proxy, static serving |
| **Backend** | Python 3.12-slim | 8000 | FastAPI application server |
| **Database** | PostgreSQL 16-alpine | 5432 | Main data store |
| **Cache** | Redis 7-alpine | 6379 | Caching, message broker |
| **Worker** | Python 3.12-slim | - | Celery background tasks |
| **Scheduler** | Python 3.12-slim | - | Celery Beat scheduled tasks |

### Key Features

✅ **Health Checks** - All services monitor database and Redis  
✅ **Persistent Storage** - Volumes for data, models, uploads  
✅ **Auto-Restart** - Services restart on failure  
✅ **Network Isolation** - Internal bridge network  
✅ **Security** - Non-root users, encrypted passwords  
✅ **Logging** - JSON structured logging (production)  
✅ **Backups** - Automated database backup support  

## Documentation

### Core Guides

- **[DEPLOYMENT.md](docs/DEPLOYMENT.md)** - Complete deployment guide with platform-specific instructions
- **[ENVIRONMENT.md](docs/ENVIRONMENT.md)** - Environment variables reference (40+ variables)
- **[SECURITY.md](docs/SECURITY.md)** - Security best practices and hardening
- **[OPTIMIZATION.md](docs/OPTIMIZATION.md)** - Performance tuning for production
- **[PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md)** - Pre-deployment checklist

### Scripts

- **[scripts/deploy.sh](scripts/deploy.sh)** - Main deployment orchestration (9 actions)
- **[scripts/setup-env.sh](scripts/setup-env.sh)** - Environment setup with secure secrets
- **[scripts/README.md](scripts/README.md)** - Scripts documentation

### Configuration

- **[docker-compose.prod.yml](docker-compose.prod.yml)** - Complete production orchestration
- **[frontend/Dockerfile.prod](frontend/Dockerfile.prod)** - Optimized frontend container
- **[backend/Dockerfile.prod](backend/Dockerfile.prod)** - Optimized backend container
- **[frontend/nginx.conf](frontend/nginx.conf)** - Production Nginx configuration
- **[frontend/.dockerignore](frontend/.dockerignore)** - Build optimizations
- **[backend/.dockerignore](backend/.dockerignore)** - Build optimizations

## Deployment Commands

### Initial Setup

```bash
# 1. Generate secure environment
./scripts/setup-env.sh production

# 2. Review and customize
vim .env.production

# 3. Full production deployment
./scripts/deploy.sh production deploy
```

### Routine Operations

```bash
# View service status
docker compose -f docker-compose.prod.yml ps

# View logs (all services)
docker compose -f docker-compose.prod.yml logs -f

# View backend logs only
docker compose -f docker-compose.prod.yml logs -f backend

# Health check
./scripts/deploy.sh production health

# Database backup
./scripts/deploy.sh production backup
```

### Maintenance

```bash
# Stop services
./scripts/deploy.sh production stop

# Start services
./scripts/deploy.sh production start

# Rebuild images
./scripts/deploy.sh production build

# Run database migrations
./scripts/deploy.sh production migrate
```

## Environment Configuration

### Minimal Required Variables

```bash
APP_ENV=production
APP_DEBUG=false
BACKEND_CORS_ORIGINS=https://your-domain.com
JWT_SECRET_KEY=<generate-with-secrets.token_urlsafe(32)>
POSTGRES_PASSWORD=<strong-password-20-chars>
GEMINI_API_KEY=<your-gemini-key>
```

### Generate Secure Values

```bash
# JWT Secret
python3 -c "import secrets; print(secrets.token_urlsafe(32))"

# Database Password
python3 -c "import secrets, string; chars = string.ascii_letters + string.digits + '!@#$%^&*'; print(''.join(secrets.choice(chars) for _ in range(24)))"
```

See [ENVIRONMENT.md](docs/ENVIRONMENT.md) for complete reference (40+ variables).

## Platform Deployment

### Render.com (Easiest)

1. Create managed PostgreSQL database
2. Create managed Redis cache
3. Deploy backend service (use docker-compose or Dockerfile.prod)
4. Deploy worker and beat services
5. Deploy frontend
6. Configure health checks and auto-scaling

### AWS ECS/Fargate

1. Create ECR repositories
2. Push images to ECR
3. Create task definitions
4. Launch Fargate services
5. Configure RDS PostgreSQL
6. Configure ElastiCache Redis
7. Setup load balancer

### Self-Hosted (VPS/Bare Metal)

1. Install Docker and Docker Compose
2. Clone repository
3. Run setup-env.sh
4. Run deploy.sh
5. Configure reverse proxy/firewall

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed platform guides.

## Monitoring & Maintenance

### Health Monitoring

```bash
# API endpoint
curl http://localhost:8000/api/v1/health

# Database
docker exec sentinelml-postgres pg_isready

# Redis
docker exec sentinelml-redis redis-cli ping

# Celery workers
docker exec sentinelml-celery-worker celery -A app.automation.celery_app inspect active
```

### Backups

```bash
# Manual backup
./scripts/deploy.sh production backup

# Automated (add to crontab)
0 2 * * * /path/to/sentinelml/scripts/deploy.sh production backup

# Restore
docker exec sentinelml-postgres psql -U sentinelml sentinelml < backup.sql
```

### Performance Optimization

See [OPTIMIZATION.md](docs/OPTIMIZATION.md) for:
- Database tuning
- Redis configuration
- Celery optimization
- Frontend performance
- Load testing procedures

## Security

See [SECURITY.md](docs/SECURITY.md) for comprehensive security guidance:

✅ Secrets management  
✅ Database hardening  
✅ API security  
✅ Container security  
✅ Network policies  
✅ Monitoring & logging  
✅ Backup encryption  
✅ Compliance considerations  

## Pre-Deployment Checklist

```bash
# Use the production checklist
cat docs/PRODUCTION_CHECKLIST.md

# Quick validation
./scripts/deploy.sh production validate

# Test build
./scripts/deploy.sh production build

# Test run on staging first!
./scripts/deploy.sh staging deploy
```

## Troubleshooting

### Services won't start
```bash
./scripts/deploy.sh production validate
docker compose -f docker-compose.prod.yml logs
```

### Database connection failures
```bash
docker exec sentinelml-postgres psql -U sentinelml sentinelml -c "SELECT 1"
echo $DATABASE_URL
```

### Celery tasks not running
```bash
docker exec sentinelml-celery-worker celery -A app.automation.celery_app inspect active
docker compose -f docker-compose.prod.yml logs celery-worker
```

### High memory usage
```bash
docker stats
# Reduce Celery concurrency in docker-compose.prod.yml
```

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed troubleshooting.

## Scaling

### Horizontal Scaling
- Multiple backend instances behind load balancer
- Multiple worker instances
- Read replicas for database

### Vertical Scaling
- Increase machine resources
- Tune database buffer pools
- Increase Celery worker concurrency
- Increase Redis memory limits

See [OPTIMIZATION.md](docs/OPTIMIZATION.md) for scaling strategies.

## Support & Resources

| Resource | Location |
|----------|----------|
| Deployment Guide | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Environment Vars | [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md) |
| Security Guide | [docs/SECURITY.md](docs/SECURITY.md) |
| Performance Tuning | [docs/OPTIMIZATION.md](docs/OPTIMIZATION.md) |
| Pre-Flight Checklist | [docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md) |
| Scripts Documentation | [scripts/README.md](scripts/README.md) |
| API Docs | http://localhost:8000/docs |
| Health Check | http://localhost:8000/api/v1/health |

## File Structure

```
SentinelML/
├── docker-compose.prod.yml          # Production orchestration
├── docs/
│   ├── DEPLOYMENT.md                # Comprehensive deployment guide
│   ├── ENVIRONMENT.md               # Environment variables reference
│   ├── SECURITY.md                  # Security best practices
│   ├── OPTIMIZATION.md              # Performance tuning guide
│   └── PRODUCTION_CHECKLIST.md      # Pre-deployment checklist
├── scripts/
│   ├── deploy.sh                    # Main deployment script
│   ├── setup-env.sh                 # Environment setup script
│   └── README.md                    # Scripts documentation
├── backend/
│   ├── Dockerfile.prod              # Production backend image
│   ├── .dockerignore                # Build optimizations
│   └── app/
│       ├── core/logging.py          # JSON logging
│       ├── core/redis_client.py     # Redis singleton
│       └── api/v1/endpoints/
│           └── health.py            # Health check endpoint
├── frontend/
│   ├── Dockerfile.prod              # Production frontend image
│   ├── nginx.conf                   # Nginx production config
│   └── .dockerignore                # Build optimizations
└── .env.production                  # Generated at deployment time
```

## Quick Links

- **Get Started**: Run `./scripts/setup-env.sh production` then `./scripts/deploy.sh production deploy`
- **Documentation**: See `docs/` directory
- **Troubleshooting**: See [DEPLOYMENT.md](docs/DEPLOYMENT.md#troubleshooting)
- **Scripts**: See [scripts/README.md](scripts/README.md)
- **API Health**: `curl http://localhost:8000/api/v1/health`

## Next Steps

1. ✅ Read [SECURITY.md](docs/SECURITY.md) for production hardening
2. ✅ Review [ENVIRONMENT.md](docs/ENVIRONMENT.md) for all configuration options
3. ✅ Use [PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md) before deploying
4. ✅ Follow [DEPLOYMENT.md](docs/DEPLOYMENT.md) for platform-specific guidance
5. ✅ Reference [OPTIMIZATION.md](docs/OPTIMIZATION.md) for performance tuning
6. ✅ Use [scripts/](scripts/) for deployment automation

**Ready to deploy?** Run:
```bash
./scripts/setup-env.sh production
./scripts/deploy.sh production deploy
```

---

**Version**: 1.0  
**Last Updated**: 2024  
**Status**: Production Ready ✅
