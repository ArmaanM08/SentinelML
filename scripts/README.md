# SentinelML Deployment Scripts

This directory contains scripts for managing the production lifecycle of SentinelML.

## Scripts

### deploy.sh

Main deployment orchestration script.

**Usage:**
```bash
./deploy.sh [environment] [action]
```

**Environments:**
- `production` - Production deployment
- `staging` - Staging environment
- `development` - Development environment

**Actions:**
- `validate` - Validate environment configuration
- `build` - Build Docker images
- `start` - Start services
- `deploy` - Full deployment (backup → build → start → migrate → health-check)
- `migrate` - Run database migrations
- `logs` - Show service logs
- `health` - Run health checks
- `backup` - Backup database
- `stop` - Stop services

**Examples:**
```bash
# Full production deployment
./deploy.sh production deploy

# Build images for staging
./deploy.sh staging build

# View production logs
./deploy.sh production logs

# Backup production database
./deploy.sh production backup
```

### setup-env.sh

Environment file generator with secure credential generation.

**Usage:**
```bash
./setup-env.sh [environment]
```

**What it does:**
1. Generates cryptographically secure JWT secret
2. Generates strong database password
3. Creates `.env.[environment]` file with all required variables
4. Sets restrictive file permissions (600)

**Example:**
```bash
./setup-env.sh production

# Creates: .env.production
# Output: Generated credentials and next steps
```

## Workflow

### Initial Deployment

1. **Generate environment:**
   ```bash
   ./setup-env.sh production
   vim .env.production  # Review and customize
   ```

2. **Deploy to production:**
   ```bash
   ./deploy.sh production deploy
   ```

3. **Verify:**
   ```bash
   ./deploy.sh production health
   ./deploy.sh production logs --tail=50
   ```

### Routine Maintenance

**Daily backups:**
```bash
0 2 * * * /path/to/deploy.sh production backup
```

**View logs:**
```bash
./deploy.sh production logs -f
```

**Health checks:**
```bash
./deploy.sh production health
```

### Updates

1. **Build new images:**
   ```bash
   ./deploy.sh production build
   ```

2. **Backup before updating:**
   ```bash
   ./deploy.sh production backup
   ```

3. **Rolling restart (with health checks):**
   ```bash
   docker compose -f docker-compose.prod.yml restart backend
   ./deploy.sh production health
   ```

### Emergency Operations

**Stop all services:**
```bash
./deploy.sh production stop
```

**Quick restart:**
```bash
./deploy.sh production start
```

**Emergency backup:**
```bash
./deploy.sh production backup
```

## Configuration

### Environment Variables

Both scripts use environment variables from `.env.[environment]` file:

**Required:**
- `APP_ENV` - Environment name
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET_KEY` - JWT signing key
- `BACKEND_CORS_ORIGINS` - Allowed CORS origins

**Optional:**
- `GEMINI_API_KEY` - Google Generative AI key
- `SMTP_*` - Email configuration
- `POSTGRES_*` - Database credentials
- `REDIS_URL` - Redis connection string

See `docs/ENVIRONMENT.md` for complete reference.

## Troubleshooting

### Scripts not executable
```bash
chmod +x deploy.sh setup-env.sh
```

### Permission denied errors
```bash
# Run with sudo (if needed)
sudo ./deploy.sh production deploy

# Or add user to docker group
sudo usermod -aG docker $USER
```

### Environment file not found
```bash
# Check file exists and is in correct directory
ls -la .env.production

# Recreate if needed
./setup-env.sh production
```

### Docker Compose errors
```bash
# Verify docker-compose.prod.yml syntax
docker-compose -f docker-compose.prod.yml config

# Check Docker daemon running
docker ps
```

## Advanced Usage

### Multiple environments
```bash
# Development
./deploy.sh development build

# Staging
./deploy.sh staging deploy

# Production
./deploy.sh production deploy
```

### Custom actions
```bash
# You can run individual script functions directly
source deploy.sh
validate_environment  # Just validate
health_check          # Just health check
```

### Automation

**Daily backup to S3:**
```bash
#!/bin/bash
cd /path/to/sentinelml
./deploy.sh production backup
aws s3 cp backups/sentinelml_*.sql s3://my-bucket/backups/
```

**Weekly deployment updates:**
```bash
#!/bin/bash
cd /path/to/sentinelml
git pull origin main
./deploy.sh production build
./deploy.sh production deploy
```

## Security Notes

- Scripts load `.env.[environment]` with sensitive data
- Never commit `.env` files to version control
- Scripts should run with restricted permissions
- Add audit logging for production deployments
- Restrict access to deploy scripts to authorized users

## Support

For issues or questions:
1. Check logs: `./deploy.sh [env] logs`
2. Review docs: See `docs/` directory
3. Test configuration: `./deploy.sh [env] validate`
4. Check health: `./deploy.sh [env] health`
