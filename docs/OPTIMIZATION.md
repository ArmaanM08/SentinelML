# SentinelML Performance Optimization Guide

## Overview

This guide provides strategies and configurations to optimize SentinelML for production performance.

## Database Performance

### Index Optimization

```sql
-- Create indexes for common queries
CREATE INDEX idx_predictions_created_at ON predictions(created_at DESC);
CREATE INDEX idx_predictions_user_id ON predictions(user_id);
CREATE INDEX idx_uploads_status ON uploads(status) WHERE status != 'completed';
CREATE INDEX idx_alerts_created_at ON automation_alerts(created_at DESC);

-- Check index usage
SELECT indexrelname, idx_scan FROM pg_stat_user_indexes 
ORDER BY idx_scan DESC;
```

### Connection Pooling

```yaml
# docker-compose.prod.yml
postgres:
  environment:
    POSTGRES_INIT_ARGS: >
      -c max_connections=200
      -c shared_buffers=1GB
      -c effective_cache_size=3GB
      -c maintenance_work_mem=256MB
      -c work_mem=4MB
      -c random_page_cost=1.1
      -c effective_io_concurrency=200
```

### Query Optimization

```python
# Use select_related for foreign keys
predictions = db.query(Prediction).select_related('user').filter(...).all()

# Use in_ for multiple conditions
user_ids = [1, 2, 3, 4, 5]
predictions = db.query(Prediction).filter(Prediction.user_id.in_(user_ids))

# Limit result sets
predictions = db.query(Prediction).limit(100).offset(0)

# Use count() efficiently
count = db.query(Prediction).filter(...).count()
```

## Redis Performance

### Memory Management

```yaml
redis:
  command: >
    redis-server
    --maxmemory 2gb
    --maxmemory-policy allkeys-lru
    --appendonly yes
    --appendfsync everysec
    --tcp-backlog 511
    --timeout 300
```

### Key Expiration Strategy

```python
from app.core.redis_client import get_redis_client

redis_client = get_redis_client()

# Set with TTL
redis_client.setex('prediction_cache:123', 3600, json.dumps(data))  # 1 hour

# Use pipeline for batch operations
pipe = redis_client.pipeline()
for key, value in data.items():
    pipe.setex(f'cache:{key}', 3600, json.dumps(value))
pipe.execute()
```

## API Performance

### Async Operations

```python
from fastapi import BackgroundTasks

@app.post("/api/v1/predictions")
async def predict(request: PredictionRequest, background_tasks: BackgroundTasks):
    prediction = await get_prediction(request)
    
    # Run expensive operations in background
    background_tasks.add_task(store_prediction, prediction)
    background_tasks.add_task(trigger_explanations, prediction.id)
    
    return prediction
```

### Response Compression

Already configured in Nginx:
```nginx
gzip on;
gzip_comp_level 6;
gzip_types text/plain text/css application/json;
```

### Caching Strategy

```python
from functools import lru_cache

@lru_cache(maxsize=128)
def get_model_stats(model_id: int):
    """Cache model statistics in memory"""
    return calculate_stats(model_id)

# Cache API responses (example)
@app.get("/api/v1/predictions/metrics")
def get_metrics(request: Request):
    cache_key = "metrics_cache"
    cached = redis_client.get(cache_key)
    
    if cached:
        return json.loads(cached)
    
    metrics = calculate_metrics()
    redis_client.setex(cache_key, 300, json.dumps(metrics))  # 5 min TTL
    
    return metrics
```

## Celery Optimization

### Worker Configuration

```bash
# Increase concurrency based on CPU cores
celery -A app.automation.celery_app worker \
  --loglevel=info \
  --concurrency=8 \
  --prefetch-multiplier=4 \
  --max-tasks-per-child=1000 \
  --pool=prefork
```

### Task Optimization

```python
@celery_app.task(bind=True, max_retries=3, rate_limit='100/m')
def process_prediction(self, prediction_id: int):
    """Rate limited to 100 per minute"""
    try:
        # Process prediction
        pass
    except Exception as exc:
        # Exponential backoff retry
        raise self.retry(exc=exc, countdown=2 ** self.request.retries)
```

## Frontend Performance

### Bundle Optimization

```bash
# Check bundle size
npm run build && du -sh dist

# Code splitting
import { lazy, Suspense } from 'react';
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

# Usage
<Suspense fallback={<Loading />}>
  <DashboardPage />
</Suspense>
```

### Nginx Caching

```nginx
# Aggressive caching for static assets
location ~* \.(js|css|png|jpg|gif|ico)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# Don't cache HTML
location ~* \.html?$ {
    expires -1;
    add_header Cache-Control "must-revalidate, public";
}
```

## Monitoring & Metrics

### Database Performance

```sql
-- Monitor slow queries
SELECT query, calls, mean_exec_time, max_exec_time 
FROM pg_stat_statements 
ORDER BY mean_exec_time DESC 
LIMIT 10;

-- Monitor connections
SELECT datname, count(*) 
FROM pg_stat_activity 
GROUP BY datname;

-- Table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
FROM pg_tables 
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Application Metrics

Track with Prometheus:
```python
from prometheus_client import Counter, Histogram, Gauge

prediction_counter = Counter('predictions_total', 'Total predictions')
prediction_latency = Histogram('prediction_latency_seconds', 'Prediction latency')
queue_depth = Gauge('celery_queue_depth', 'Celery queue depth')

@app.post("/api/v1/predictions")
async def predict(request: PredictionRequest):
    with prediction_latency.time():
        result = await get_prediction(request)
        prediction_counter.inc()
    return result
```

## Scalability Patterns

### Horizontal Scaling

```yaml
# Multiple backend instances
backend-1:
  ...
backend-2:
  ...
backend-3:
  ...

# Load balancer (Nginx)
upstream backend {
    server backend-1:8000;
    server backend-2:8000;
    server backend-3:8000;
}
```

### Read Replicas

```python
# Use read replicas for queries
REPLICA_URL = "postgresql+psycopg://user:pass@replica-host/db"
replica_engine = create_engine(REPLICA_URL)

# Write to primary, read from replica
primary_session = Session(bind=primary_engine)
replica_session = Session(bind=replica_engine)

# Use replica for large queries
metrics = replica_session.query(Prediction).all()
```

### Caching Tier

```
Request → Cache (Redis) → Database
           ↓ (miss)
        Database → Cache update
```

## Configuration Benchmarks

### Development

```yaml
postgres:
  environment:
    shared_buffers: 256MB
    max_connections: 20

redis:
  command: redis-server --maxmemory 512mb

celery:
  concurrency: 2
```

### Production (4GB RAM machine)

```yaml
postgres:
  environment:
    shared_buffers: 1GB
    effective_cache_size: 3GB
    work_mem: 50MB
    max_connections: 200

redis:
  command: redis-server --maxmemory 2gb --appendonly yes

celery:
  concurrency: 4
```

### Production (16GB RAM machine)

```yaml
postgres:
  environment:
    shared_buffers: 4GB
    effective_cache_size: 12GB
    work_mem: 100MB
    max_connections: 400

redis:
  command: redis-server --maxmemory 8gb --appendonly yes

celery:
  concurrency: 8
```

## Performance Testing

### Load Testing

```bash
# Using locust
pip install locust

# locustfile.py
from locust import HttpUser, task

class APIUser(HttpUser):
    @task
    def predict(self):
        self.client.post("/api/v1/predictions", json={...})

# Run
locust -f locustfile.py --host=http://localhost:8000
```

### Database Benchmarking

```bash
# pgbench
pgbench -c 10 -j 2 -t 1000 sentinelml

# Results show TPS (transactions per second)
```

### Profiling

```python
# cProfile
python -m cProfile -s cumulative app/main.py

# Memory profiling
pip install memory-profiler
python -m memory_profiler script.py
```

## Optimization Checklist

- [ ] Database indexes created for frequent queries
- [ ] Connection pooling configured
- [ ] Redis persistence enabled
- [ ] API response compression enabled
- [ ] Caching strategy implemented
- [ ] Celery workers tuned for CPU cores
- [ ] Frontend bundle optimized
- [ ] Static assets cached (1 year)
- [ ] Load testing performed
- [ ] Slow queries identified and optimized
- [ ] Monitoring/alerting configured
- [ ] Auto-scaling rules defined
- [ ] Backup procedures optimized
- [ ] CDN configured (if applicable)
- [ ] Database replication considered
