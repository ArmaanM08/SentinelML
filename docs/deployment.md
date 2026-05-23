# SentinelML Production Deployment Guide

## Overview

This guide covers deploying SentinelML to production using Docker and Docker Compose. The architecture includes:

- **PostgreSQL**: Persistent data storage with automatic backups
- **Redis**: Caching and message broker for Celery
- **FastAPI Backend**: Core API server with health checks
- **Celery Worker**: Background job processing
- **Celery Beat**: Scheduled task execution
- **Nginx Frontend**: Reverse proxy and static file serving

## Prerequisites

- Docker Engine 20.10+ or Docker Desktop
- Docker Compose 2.0+
- At least 4GB RAM and 20GB disk space
- Access to required third-party services (PostgreSQL, Redis, Gemini API, SMTP)

## Quick Start

### 1. Generate Environment Configuration

```bash
chmod +x scripts/setup-env.sh
./scripts/setup-env.sh production
```

This creates `.env.production` with secure defaults. Edit it with your specific configuration:

```bash
vim .env.production
```

**Critical settings to update:**
- `BACKEND_CORS_ORIGINS`: Your frontend domain
- `JWT_SECRET_KEY`: Already generated, but verify it's strong
- `POSTGRES_PASSWORD`: Already generated, but change if desired
- `GEMINI_API_KEY`: Your Google Generative AI key
- `SMTP_*`: Your email service credentials
- `DATABASE_URL`: If using managed database
- `REDIS_URL`: If using managed cache

### 2. Deploy to Production

```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh production deploy
```

This script:
1. ✅ Validates environment configuration
2. 💾 Backs up existing database (if any)
3. 📦 Builds Docker images
4. 🔥 Starts all services
5. 📝 Runs database migrations
6. 💚 Performs health checks

### 3. Verify Deployment

```bash
# Check service status
docker compose -f docker-compose.prod.yml ps

# View logs
docker compose -f docker-compose.prod.yml logs -f

# Test API health
curl http://localhost:8000/api/v1/health
```

## Platform-Specific Deployment

### Render.com (Recommended for Ease)

**Backend Service:**
```
Service Name: sentinelml-api
Build Command: (use Dockerfile.prod)
Start Command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
Environment: .env.production values
Disk: 10GB
```

**Celery Worker:**
```
Service Name: sentinelml-worker
Start Command: celery -A app.automation.celery_app worker --loglevel=info --concurrency=4
```

**Celery Beat:**
```
Service Name: sentinelml-beat
Start Command: celery -A app.automation.celery_app beat --loglevel=info
```

**Frontend:**
```
Static Site Name: sentinelml-dashboard
Build Command: npm run build
Publish Directory: dist
```

### AWS ECS/Fargate

1. Create ECR repositories for backend, worker, beat, frontend
2. Push docker images
3. Create task definitions
4. Create Fargate services with ALB
5. Configure RDS PostgreSQL
6. Configure ElastiCache Redis
7. Configure CloudWatch monitoring

### Docker Compose (Self-Hosted)

Use `docker-compose.prod.yml` on any server with Docker:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d
```

## Architecture Details

### Backend Service
- Port: 8000
- Workers: 4 Uvicorn workers
- Health Check: `/api/v1/health` (checks DB & Redis)
- Auto-restart on failure

### Celery Worker & Beat
- Message Queue: Redis
- Task Persistence: Redis result backend
- Default Schedules:
  - Retrain: 2 AM daily
  - Reports: 4 AM daily  
  - Monitoring: Every 15 minutes
  - Alert Checks: Every hour

### Database
- PostgreSQL 16 Alpine
- Persistent storage
- Automated health checks
- Backup support

### Cache Layer
- Redis 7 with persistence
- LRU memory management
- Queue operations
- Session/data caching

### Frontend
- Nginx reverse proxy
- Gzip compression
- Security headers
- API route proxying
- Static asset caching

## Monitoring & Troubleshooting

### Health Checks

```bash
# API health with dependencies
curl http://localhost:8000/api/v1/health | jq .

# Database connectivity
docker exec sentinelml-postgres pg_isready

# Redis connectivity
docker exec sentinelml-redis redis-cli ping

# Worker status
docker exec sentinelml-celery-worker celery -A app.automation.celery_app inspect active

# Scheduled tasks
docker exec sentinelml-celery-beat celery -A app.automation.celery_app inspect scheduled
```

### Log Access

```bash
# All services
docker compose -f docker-compose.prod.yml logs -f

# Specific service
docker compose -f docker-compose.prod.yml logs -f backend

# Last 50 lines
docker compose -f docker-compose.prod.yml logs --tail=50
```

### Common Issues

**Services not starting:**
- Check `.env` file syntax
- Verify all required env vars are set
- Check Docker daemon running
- Review container logs

**Database connection errors:**
- Verify `DATABASE_URL` is correct
- Check PostgreSQL container is healthy
- Ensure network connectivity between containers
- Check credentials match

**Celery tasks not executing:**
- Verify Redis is running
- Check celery-worker and celery-beat containers
- Review task logs
- Verify cron expressions are valid

**Memory/resource issues:**
- Monitor with `docker stats`
- Reduce Celery worker concurrency
- Increase container resource limits
- Implement data cleanup/archiving

## Backups & Recovery

### Automatic Backups

Add to crontab:
```bash
0 2 * * * /path/to/sentinelml/scripts/deploy.sh production backup
```

### Manual Backup

```bash
./scripts/deploy.sh production backup
```

### Restore from Backup

```bash
docker exec sentinelml-postgres psql -U sentinelml sentinelml < backup_file.sql
```

## Performance Optimization

### Database Tuning

```yaml
POSTGRES_INITDB_ARGS: >
  -c shared_buffers=1GB 
  -c max_connections=200 
  -c work_mem=50MB 
  -c effective_cache_size=3GB
```

### Redis Configuration

```yaml
command: redis-server --maxmemory 2gb --maxmemory-policy allkeys-lru --appendonly yes
```

### API Optimization

- Enable gzip compression
- Implement query caching
- Use connection pooling
- Add database indexes
- Optimize N+1 queries

## Security Best Practices

1. **Secrets Management**
   - Use strong random JWT secrets
   - Rotate secrets regularly
   - Store in secret manager
   - Never commit to version control

2. **Database Protection**
   - Strong passwords
   - Network isolation (VPC/security groups)
   - SSL connections
   - Regular updates

3. **API Security**
   - HTTPS/TLS enforcement
   - Rate limiting
   - Request validation
   - CORS configuration

4. **Container Security**
   - Non-root users (configured)
   - Regular image scanning
   - Private registries
   - Image signing

5. **Monitoring & Logging**
   - Centralized logging
   - Error alerts
   - Resource monitoring
   - Audit logging

## Support

- Documentation: /docs directory
- API Docs: http://localhost:8000/docs
- Health Check: http://localhost:8000/api/v1/health
