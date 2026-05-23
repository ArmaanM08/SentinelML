# SentinelML Production Readiness Checklist

Use this checklist before deploying SentinelML to production.

## Security Checks

- [ ] **Secrets Management**
  - [ ] JWT_SECRET_KEY generated and strong (32+ chars, cryptographically random)
  - [ ] POSTGRES_PASSWORD is strong (20+ chars, mix of types)
  - [ ] All secrets stored in secure location (not in Git)
  - [ ] `.env` files added to `.gitignore`
  - [ ] No hardcoded secrets in source code

- [ ] **Network Security**
  - [ ] HTTPS/TLS enabled with valid certificate
  - [ ] CORS origins set to specific domains (not *)
  - [ ] Database only accessible from app network
  - [ ] Redis only accessible from app network
  - [ ] SSH access restricted to authorized IPs

- [ ] **Container Security**
  - [ ] Non-root users configured (✓ already done)
  - [ ] Images scanned for vulnerabilities
  - [ ] Base images updated to latest patches
  - [ ] `.dockerignore` files created (✓ done)
  - [ ] Private image registry used (if applicable)

- [ ] **Database Security**
  - [ ] PostgreSQL password changed from default
  - [ ] SSL/TLS connections configured
  - [ ] Database backups encrypted
  - [ ] Regular backups scheduled
  - [ ] Backups tested for restoration

## Performance & Infrastructure

- [ ] **Database**
  - [ ] Indexes created for frequent queries
  - [ ] Query optimization completed
  - [ ] Connection pooling configured
  - [ ] Shared buffers tuned (at least 1GB for production)
  - [ ] Query logging enabled for monitoring

- [ ] **Redis**
  - [ ] Memory limits configured
  - [ ] Persistence enabled (RDB or AOF)
  - [ ] LRU eviction policy set
  - [ ] Monitoring configured

- [ ] **API Server**
  - [ ] Uvicorn workers configured (4+ for production)
  - [ ] Health check endpoint working
  - [ ] Response compression enabled
  - [ ] Rate limiting configured
  - [ ] Request validation implemented

- [ ] **Celery**
  - [ ] Workers concurrency tuned (based on CPU cores)
  - [ ] Beat scheduler enabled
  - [ ] Task timeouts configured
  - [ ] Dead letter queue configured
  - [ ] Worker logs monitored

- [ ] **Frontend**
  - [ ] Production build optimized
  - [ ] Bundle size reviewed
  - [ ] Code splitting implemented
  - [ ] Static assets cached (1 year)
  - [ ] Nginx gzip compression enabled

## Monitoring & Logging

- [ ] **Logging**
  - [ ] JSON logging configured (✓ done)
  - [ ] Structured logging to external service
  - [ ] Error alerting configured
  - [ ] Log retention policies set
  - [ ] Sensitive data not logged

- [ ] **Monitoring**
  - [ ] Health check monitoring enabled
  - [ ] CPU/Memory/Disk monitoring active
  - [ ] Database connection pool monitored
  - [ ] API response time tracking
  - [ ] Queue depth monitoring

- [ ] **Alerts**
  - [ ] Failed health checks alert
  - [ ] High resource usage alert
  - [ ] Database connection failures alert
  - [ ] API error rate alert
  - [ ] Celery task failures alert

## Backup & Disaster Recovery

- [ ] **Backups**
  - [ ] Daily backup schedule configured
  - [ ] Backups stored securely (not same server)
  - [ ] Backup encryption enabled
  - [ ] Restore procedure documented
  - [ ] Restore testing scheduled (weekly)

- [ ] **Disaster Recovery**
  - [ ] RTO (Recovery Time Objective) defined
  - [ ] RPO (Recovery Point Objective) defined
  - [ ] Runbooks for common failures
  - [ ] Hot standby or replication configured
  - [ ] Incident response plan documented

## Configuration Management

- [ ] **Environment**
  - [ ] `.env.production` created and secured
  - [ ] All required variables set
  - [ ] No default credentials used
  - [ ] Configuration validated before deployment
  - [ ] Secrets rotated periodically

- [ ] **Deployment**
  - [ ] Docker Compose configuration validated
  - [ ] Health checks configured correctly
  - [ ] Volumes and storage paths defined
  - [ ] Network policies defined
  - [ ] Resource limits set

- [ ] **Documentation**
  - [ ] Deployment guide completed
  - [ ] Security procedures documented
  - [ ] Troubleshooting guide written
  - [ ] Runbooks for common tasks created
  - [ ] Architecture diagram updated

## Pre-Deployment Testing

- [ ] **Build Testing**
  - [ ] Docker images build successfully
  - [ ] No build warnings or errors
  - [ ] Image sizes reasonable
  - [ ] Health checks working

- [ ] **Functional Testing**
  - [ ] Authentication working
  - [ ] API endpoints responding
  - [ ] Database operations successful
  - [ ] File uploads working
  - [ ] Predictions generating correctly
  - [ ] UI rendering properly
  - [ ] Gemini AI integration working

- [ ] **Integration Testing**
  - [ ] Frontend → Backend communication
  - [ ] Backend → Database operations
  - [ ] Backend → Redis operations
  - [ ] Celery task execution
  - [ ] Email notifications sending

- [ ] **Load Testing**
  - [ ] API handles expected load
  - [ ] Database connections stable
  - [ ] Redis operations under load
  - [ ] Memory usage reasonable
  - [ ] No connection pool exhaustion

- [ ] **Security Testing**
  - [ ] SQL injection attempts blocked
  - [ ] XSS attempts blocked
  - [ ] CSRF protection working
  - [ ] Authentication enforced
  - [ ] Rate limiting working

## Platform-Specific (if applicable)

### Render.com
- [ ] PostgreSQL database created and configured
- [ ] Redis cache created and configured
- [ ] Services created with correct start commands
- [ ] Environment variables configured
- [ ] Disk space allocated (10GB+ for backend)
- [ ] Scaling rules configured

### AWS
- [ ] RDS PostgreSQL instance created
- [ ] ElastiCache Redis cluster created
- [ ] ECS task definitions created
- [ ] Load balancer configured
- [ ] Auto-scaling policies defined
- [ ] CloudWatch monitoring enabled
- [ ] S3 bucket for backups created
- [ ] IAM roles and policies configured

### Azure
- [ ] Azure Database for PostgreSQL created
- [ ] Azure Cache for Redis created
- [ ] Container Registry created
- [ ] Container Instances/App Service deployed
- [ ] Application Insights monitoring configured
- [ ] Key Vault for secrets configured
- [ ] Blob Storage for backups configured

## Verification Commands

Run before production deployment:

```bash
# 1. Validate environment
./scripts/deploy.sh production validate

# 2. Build images (dry run)
./scripts/deploy.sh production build

# 3. Start services (on test server)
./scripts/deploy.sh production start

# 4. Run migrations
./scripts/deploy.sh production migrate

# 5. Health checks
./scripts/deploy.sh production health

# 6. Test API
curl -s http://localhost:8000/api/v1/health | jq .

# 7. Test database
docker exec sentinelml-postgres psql -U sentinelml sentinelml -c "SELECT version();"

# 8. Test Redis
docker exec sentinelml-redis redis-cli ping

# 9. Review logs
./scripts/deploy.sh production logs --tail=50

# 10. Backup test
./scripts/deploy.sh production backup
```

## Approval Sign-Off

**Deployment approved by:**
- [ ] Security team: _________________ (date: ___)
- [ ] Infrastructure team: _________________ (date: ___)
- [ ] QA team: _________________ (date: ___)
- [ ] Product team: _________________ (date: ___)

**Deployment completed by:**
- [ ] Engineer: _________________ (date: ___)
- [ ] Verified by: _________________ (date: ___)

## Post-Deployment

- [ ] Monitor application for 24 hours
- [ ] Check health checks passing
- [ ] Verify all services running
- [ ] Test critical user workflows
- [ ] Check error rates and latency
- [ ] Verify backups running
- [ ] Document any issues encountered
- [ ] Update runbooks with learnings

## Notes

Use this section for additional notes or deviations:

_____________________________________________________________________________

_____________________________________________________________________________

_____________________________________________________________________________
