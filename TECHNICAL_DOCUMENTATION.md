# SentinelML - Detailed Technical Documentation

Comprehensive technical documentation explaining all components, design decisions, and system interconnections.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Technology Stack - Why These Choices](#technology-stack---why-these-choices)
3. [File Structure & Purposes](#file-structure--purposes)
4. [Component Deep Dives](#component-deep-dives)
5. [System Interconnections](#system-interconnections)
6. [Design Patterns & Rationale](#design-patterns--rationale)
7. [Data Flow](#data-flow)
8. [Security Architecture](#security-architecture)
9. [Performance Architecture](#performance-architecture)

---

## Architecture Overview

### High-Level System Design

```
┌─────────────────────────────────────────────────────────────┐
│                       Internet / Users                        │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS (TLS)
                         ▼
        ┌────────────────────────────────┐
        │   Nginx (Port 80/443)          │
        │   - Reverse Proxy               │
        │   - Static File Serving         │
        │   - Security Headers            │
        │   - Compression (gzip)          │
        └────────────────────────────────┘
                         │
         ┌───────────────┴───────────────┐
         │                               │
         ▼ (Static Assets)        ▼ (API Proxy)
    [React Frontend]         [FastAPI Backend]
                            Port 8000
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
    ┌─────────────┐  ┌──────────────┐  ┌──────────────┐
    │ PostgreSQL  │  │   Redis      │  │ Celery Tasks │
    │ (Port 5432) │  │ (Port 6379)  │  │   Workers    │
    │ - Data      │  │ - Cache      │  │ - Background │
    │ - Models    │  │ - Queue      │  │ - Training   │
    │ - Uploads   │  │ - Sessions   │  │ - Reports    │
    └─────────────┘  └──────────────┘  └──────────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
                    ▼                 ▼
                [Celery Beat]  [Celery Worker]
                - Scheduler    - Async Jobs
                - Cron Jobs    - ML Training
                - Periodic     - Data Processing
```

### Why This Architecture?

| Component | Why Used | Alternative | Why Not Alternative |
|-----------|----------|-------------|---------------------|
| **Nginx** | Reverse proxy & static serving | Apache, HAProxy | Nginx is lightweight, fast, and has excellent reverse proxy capabilities |
| **FastAPI** | API framework | Flask, Django | FastAPI is async-first, extremely fast, with built-in OpenAPI docs and type validation |
| **PostgreSQL** | Relational database | MongoDB, SQLite | PostgreSQL has excellent JSON support, ACID guarantees, and proven production reliability |
| **Redis** | Caching & message broker | Memcached, RabbitMQ | Redis serves dual purpose (cache + queue) and is simpler than using 2 separate services |
| **Celery** | Async task queue | APScheduler, Huey | Celery is industry standard, scales horizontally, integrates with any broker |
| **Docker** | Containerization | VMs, Kubernetes | Docker is lightweight, portable, and sufficient for this deployment model |
| **React** | Frontend framework | Vue, Angular | React has largest community, excellent tooling, proven at scale |

---

## Technology Stack - Why These Choices

### Backend Stack

#### FastAPI (Python Web Framework)
```
Why FastAPI over alternatives?

✅ Async-First: Native async/await support for high concurrency
✅ Performance: Ranks #1-2 in web framework benchmarks (TechEmpower)
✅ Type Safety: Full type hints with automatic validation via Pydantic
✅ Documentation: Auto-generates OpenAPI/Swagger docs at /docs
✅ Modern: Built on ASGI standard, not legacy WSGI
✅ DX: Excellent developer experience with auto-completion

Alternative Comparison:
- Flask: More lightweight but no async, no type validation
- Django: Heavy, includes ORM but slower for API-only apps
- Starlette: Lower-level ASGI framework, requires more work
```

#### PostgreSQL 16 (Database)
```
Why PostgreSQL over alternatives?

✅ ACID Compliance: Full transaction support for data integrity
✅ JSON Support: Native JSONB type for flexible data storage
✅ Indexing: B-tree, Hash, GiST, GIN indexes for performance
✅ Reliability: 25+ years of production use, proven stability
✅ Open Source: No vendor lock-in, full source code available
✅ Concurrency: Multi-version concurrency control (MVCC)
✅ Extensions: PostGIS, UUID-OSSP, TimescaleDB available

Alternative Comparison:
- MySQL: Simpler but less advanced features
- MongoDB: NoSQL flexibility but lacks ACID, harder to query
- SQLite: Perfect for single-process apps, not production multi-user
```

#### Redis 7 (Cache & Message Broker)
```
Why Redis for BOTH caching and message queue?

✅ Dual Purpose: Reduces system complexity (1 service vs 2)
✅ Performance: In-memory data structure store with sub-millisecond latency
✅ Persistence: RDB snapshots and AOF for durability
✅ Data Types: Lists (queues), Sets, Hashes, Sorted Sets, Streams
✅ Scalability: Clustering support for horizontal scaling
✅ Simplicity: Simple command protocol, easy to monitor

Alternative Comparison:
- Memcached (cache) + RabbitMQ (queue): More services, more complexity
- RabbitMQ only: Less suitable for caching, more resource-heavy
- AWS SQS + ElastiCache: Cloud lock-in, higher cost
```

#### Celery (Asynchronous Task Queue)
```
Why Celery for background jobs?

✅ Industry Standard: Used by Spotify, Instagram, Mozilla
✅ Scalable: Distribute tasks across multiple workers/machines
✅ Reliable: Task retry logic, dead-letter queues
✅ Flexible: Supports scheduling (Celery Beat)
✅ Monitoring: Integrates with Flower for web UI monitoring
✅ Language Agnostic: Works with any Python framework

Alternative Comparison:
- APScheduler: Good for simple scheduling, not distributed
- Huey: Simpler but less mature than Celery
- Temporal: More complex, overkill for this use case
```

### Frontend Stack

#### React 18 (UI Framework)
```
Why React over alternatives?

✅ Component-Based: Reusable UI components reduce code duplication
✅ Virtual DOM: Efficient rendering updates
✅ Ecosystem: Largest library ecosystem (routing, state, UI kits)
✅ Performance: Can handle complex dashboards efficiently
✅ Community: Largest development community, easiest to hire for
✅ Tooling: Best-in-class development tools and debugging

Alternative Comparison:
- Vue: Simpler learning curve but smaller ecosystem
- Angular: More enterprise but steeper learning curve, more boilerplate
- Svelte: Smaller bundle size but less mature, smaller community
```

#### TypeScript (JavaScript Superset)
```
Why TypeScript over plain JavaScript?

✅ Type Safety: Catches errors at compile time, not runtime
✅ IDE Support: Better autocomplete and refactoring
✅ Documentation: Types serve as inline documentation
✅ Maintainability: Easier to refactor large codebases
✅ DX: Prevents entire categories of bugs (null/undefined)
✅ Professional: Expected standard in modern development

Alternative Comparison:
- JavaScript: Faster to write but more bugs in production
- Flow: Type checker but TypeScript ecosystem is larger
- ReScript: More type-safe but different language syntax
```

#### TailwindCSS (Utility-First CSS)
```
Why Tailwind over alternatives?

✅ Utility-First: Compose styles directly in markup
✅ Performance: Purges unused CSS, smaller final bundle
✅ Consistency: Design tokens enforce visual consistency
✅ DX: No context-switching between CSS and JSX files
✅ Responsive: Breakpoint prefixes (md:, lg:, etc.) built-in
✅ Dark Mode: First-class dark mode support

Alternative Comparison:
- CSS Modules: Scoped but more verbose
- Styled Components: Runtime CSS-in-JS overhead
- Material-UI: Pre-built components but less customizable
- Bootstrap: Older, larger bundle, less modern DX
```

#### Recharts (Charting Library)
```
Why Recharts over alternatives?

✅ React Native: Built specifically for React (component model)
✅ Responsive: Automatically responsive to container size
✅ Composable: Build complex charts from simple components
✅ Performance: Efficiently handles large datasets
✅ Customizable: Extensive theming and customization
✅ License: MIT open source, no commercial restrictions

Alternative Comparison:
- Chart.js: Not React-optimized, imperative API
- D3.js: Powerful but steep learning curve, more verbose
- Apache ECharts: Feature-rich but heavyweight
- Plotly: Great for scientific plots, overkill for dashboards
```

### Containerization

#### Docker (Container Platform)
```
Why Docker for containerization?

✅ Portability: "Works on my machine" problem solved
✅ Consistency: Same environment dev → staging → production
✅ Efficiency: Lightweight compared to VMs (seconds vs minutes)
✅ Ecosystem: Docker Hub, Docker Compose, Docker Swarm
✅ Industry Standard: Used by 90% of cloud deployments
✅ Rollback: Easy version rollback if issues detected

Alternative Comparison:
- Virtual Machines: Heavier, slower startup, higher overhead
- Kubernetes: Overkill for single-machine deployments
- Systemd: Platform-specific, less portability
```

#### Docker Compose (Multi-Container Orchestration)
```
Why Docker Compose?

✅ Simple: YAML configuration, easy to understand
✅ Local Dev: Perfect for local development matching production
✅ Orchestration: Manages 6 services with single command
✅ Networking: Automatic networking between containers
✅ Volumes: Persistent storage without complexity
✅ Escalation: Easy to migrate to Kubernetes later if needed

Alternative Comparison:
- Kubernetes: Powerful but massive complexity overhead
- Docker Swarm: Limited features compared to Compose
- Manual Docker: Error-prone, difficult to maintain
```

---

## File Structure & Purposes

### Root Level Configuration

#### `docker-compose.prod.yml` (Production Orchestration)
```yaml
# 186 lines

Purpose:
- Defines all 6 services (postgres, redis, backend, celery-worker, 
  celery-beat, frontend)
- Specifies container images, ports, environment variables
- Configures volumes for persistent storage
- Sets up networking with bridge network
- Implements health checks for each service
- Enables automatic restart on failure

Why this approach:
- Single source of truth for infrastructure
- Reproducible deployments
- Easy to version control
- Supports local dev → production scaling

Key sections:
1. Services: Each service configuration (image, ports, env, volumes)
2. Volumes: Named volumes for data persistence (postgres_data, redis_data, app_storage)
3. Networks: Isolated bridge network for container communication
4. Health checks: Ensure services are actually healthy (database + Redis checks)
```

### Backend Directory

#### `backend/Dockerfile.prod` (Production Container Image)
```dockerfile
# Multi-stage build approach

Stage 1 - Builder:
FROM python:3.12-slim
- Install pip-tools and create wheels
- Compiles Python wheels (faster installation)
- Discarded in final image (no source code)

Stage 2 - Runtime:
FROM python:3.12-slim
- Copy only wheels from builder
- Install runtime dependencies
- Create non-root user (sentinelml:1001)
- Copy application code
- Expose port 8000
- Run Uvicorn with 4 workers
- Health check via curl to /api/v1/health

Why multi-stage:
✅ Smaller final image (builder stage discarded)
✅ Faster deployment (wheels pre-compiled)
✅ Security hardening (no build tools in final image)
✅ Non-root user prevents privilege escalation

Why 4 workers:
✅ Typical for general workloads
✅ Configurable per CPU cores in production
✅ Trade-off between concurrency and memory
```

#### `backend/.dockerignore` (Build Optimization)
```
Purpose: Exclude files from Docker build context

Excluded:
- __pycache__/: Compiled Python cache
- .pytest_cache/: Test cache
- .env files: Secrets not in image
- .git/: Version control not needed
- storage/: Mounted as volume instead
- logs/: Not persistent in image

Why this matters:
✅ Smaller build context (faster docker build)
✅ Faster file transfer to daemon
✅ Cleaner final image
✅ No accidental secrets in image
```

#### `backend/app/core/logging.py` (Production Logging)
```python
Purpose: Structured JSON logging for production

Key Features:
1. JSONFormatter class:
   - Outputs JSON (not plain text)
   - Includes: timestamp, level, logger, message, module, function, line
   - Captures exceptions with full stack trace

2. Conditional formatting:
   - Production (APP_ENV=production): JSON format
   - Development: Pretty colored output (easier to read)

3. Structured fields:
   - timestamp: ISO 8601 UTC format
   - level: DEBUG, INFO, WARNING, ERROR, CRITICAL
   - logger: Module name (e.g., app.api.endpoints.predictions)
   - message: Human-readable description
   - module: Python module name
   - function: Function where log originated
   - line: Line number
   - exception: Full traceback (if error)

Why JSON logging:
✅ Easily parsed by log aggregation services
✅ Machine-readable for alerts and dashboards
✅ Can add structured fields (user_id, request_id, etc.)
✅ Compatible with Elasticsearch, Splunk, CloudWatch, etc.

Why conditional:
✅ JSON hard to read during development
✅ Pretty formatting helps debugging
✅ Zero-cost abstraction (no conditional at runtime)
```

#### `backend/app/core/redis_client.py` (Redis Singleton)
```python
Purpose: Centralized Redis connection management

Pattern - Singleton:
```
Ensures only ONE Redis connection across entire app
- First call: creates connection pool
- Subsequent calls: reuse same connection
- cleanup: close_redis_client() at app shutdown

Why Singleton:
✅ Connection pooling: reuse connections efficiently
✅ Single source of truth: consistent configuration
✅ Centralized error handling: all Redis errors caught here
✅ Easy to mock in tests
✅ Simple to switch backends (add config flag)

Connection URL pattern:
redis://[username:password@]host:port/database
- username: Optional auth username
- password: Optional auth password
- host: Redis server address
- port: Redis server port (default 6379)
- database: Database number (0-15, default 0)

Example URLs:
redis://localhost:6379/0           # Local, no auth
redis://user:pass@prod-redis:6379/0 # Production with auth
redis://redis.example.com:6380/1   # Custom port and database
```

#### `backend/app/api/v1/endpoints/health.py` (Health Check Endpoint)
```python
Purpose: Verify system health (database + Redis + app)

Endpoint: GET /api/v1/health

Response includes:
- status: "healthy" or "degraded"
- timestamp: Server time
- version: App version
- database: 
  - status: "healthy", "degraded", or "unhealthy"
  - latency_ms: Time to execute SELECT 1
  - details: Error message if unhealthy
- redis:
  - status: Similar to database
  - latency_ms: Time for PING command
  - details: Error message if unhealthy
- uptime_seconds: How long service has been running

Design decisions:

1. Latency measurement:
   - Helps detect degradation
   - Alerts can trigger on latency threshold
   - Not counting connection time (only query)

2. Overall status logic:
   - "healthy": Both database AND redis are healthy
   - "degraded": One service unhealthy but app still functional
   - "unhealthy": Service cannot function (database down)

3. Why these specific checks:
   ✅ SELECT 1: Minimal database query, proves connectivity
   ✅ PING: Minimal Redis operation, proves connectivity
   ✅ Both critical: App cannot function without either

4. Load balancer integration:
   - HTTP 200: Status healthy or degraded (don't remove from LB)
   - HTTP 503: Status unhealthy (remove from LB)
   - Latency threshold alerts (e.g., > 100ms = alert)
```

### Frontend Directory

#### `frontend/Dockerfile.prod` (Frontend Container)
```dockerfile
Stage 1 - Builder:
FROM node:20-alpine
- Install dependencies (npm ci)
- Build React app (npm run build)
- Output in dist/ directory
- Discards node_modules in final image

Stage 2 - Runtime:
FROM nginx:1.27-alpine
- Copy built app from builder to /usr/share/nginx/html
- Copy nginx.conf to /etc/nginx/nginx.conf
- Create non-root user (www-data:33)
- Expose port 80
- Run nginx
- Health check via curl to /

Why multi-stage:
✅ Final image contains only nginx + built files (small)
✅ No Node.js in final image (security, size)
✅ Production-optimized static assets

Why Alpine Linux:
✅ 5MB base image vs 200MB for ubuntu
✅ Sufficient for nginx serving static files
✅ Smaller attack surface
```

#### `frontend/nginx.conf` (Nginx Production Configuration)
```nginx
Purpose: Web server configuration with security and performance

Key sections:

1. Security Headers:
   - X-Frame-Options: SAMEORIGIN (prevent clickjacking)
   - X-Content-Type-Options: nosniff (prevent MIME sniffing)
   - X-XSS-Protection: "1; mode=block" (XSS protection)
   - Strict-Transport-Security (if HTTPS)

2. Performance:
   - gzip: Enable compression for text, JSON, CSS, JS
   - compression level 6 (balance speed vs ratio)
   - Caching headers:
     * Static assets (.js, .css): 1 year
     * HTML files: must-revalidate
     * Others: No cache

3. Reverse Proxy:
   - Upstream backend at backend:8000
   - /api/v1/* proxied to backend API
   - Headers forwarded (X-Real-IP, X-Forwarded-For)
   - Websocket support (if needed)

4. SPA Routing:
   - React Router: try_files for hash routing
   - HTML served for any request to /
   - Allows client-side routing

5. Health Check:
   - /health endpoint returns 200 OK
   - Used by Docker health check
   - Not cached (always fresh)

Why this design:
✅ Single entry point to app (frontend + backend)
✅ Same-origin for API calls (no CORS issues)
✅ Compression reduces bandwidth 60-70%
✅ Caching reduces repeat loads
✅ Security headers prevent common attacks
```

#### `frontend/.dockerignore` (Build Optimization)
```
Excluded:
- node_modules/: Reinstalled during build
- .git/: Not needed in image
- .env files: Secrets, mounted separately
- dist/, build/: Generated, recreated in build

Why matters:
✅ node_modules huge: 100MB+ excluded
✅ Faster Docker build context
✅ Cleaner final layer
```

### Scripts Directory

#### `scripts/deploy.sh` (Main Deployment Script)
```bash
Purpose: Orchestrate entire deployment lifecycle

5,176 bytes (168 lines)

Actions (what can be done):

1. validate
   - Checks required environment variables
   - Verifies .env.[environment] file exists
   - Prevents deployment with missing config

2. build
   - Runs: docker-compose build
   - Creates fresh Docker images
   - Compiles Python wheels
   - Builds React static assets

3. start
   - Runs: docker-compose up -d
   - Starts all 6 services
   - Runs migrations
   - Performs health checks

4. deploy (full cycle)
   - Backs up existing database
   - Builds new images
   - Starts services
   - Runs migrations
   - Verifies health
   - Ready for production

5. migrate
   - Runs database migrations
   - Updates schema if code changed

6. logs
   - Shows real-time logs from services
   - Useful for debugging

7. health
   - Runs health checks
   - Verifies all services functioning
   - Max 30 retry attempts

8. backup
   - Executes pg_dump
   - Creates timestamped backup file
   - Stores in ./backups/ directory

9. stop
   - Gracefully stops services
   - Preserves volumes (data persists)

Design rationale:

1. Environment validation FIRST:
   ✅ Prevents partial deployments
   ✅ Clear error messages
   ✅ Saves time (fail fast)

2. Backup BEFORE changes:
   ✅ Can restore if deployment fails
   ✅ Required for production

3. Health checks AFTER start:
   ✅ Waits for services ready
   ✅ Fails fast if issues
   ✅ 30 retries = 60 seconds max wait

4. Single environment file:
   ✅ Production, staging, dev all same script
   ✅ Less duplication
   ✅ Easy to switch environments
```

#### `scripts/setup-env.sh` (Environment Setup)
```bash
Purpose: Generate .env.[environment] with secure values

3,519 bytes (113 lines)

What it generates:

1. Cryptographically secure JWT_SECRET:
   - Uses Python secrets.token_urlsafe(32)
   - Falls back to openssl rand -base64 32
   - 32+ character random string
   - Suitable for HMAC signing

2. Strong POSTGRES_PASSWORD:
   - 24 characters minimum
   - Mix of: uppercase, lowercase, numbers, symbols
   - Uses Python secrets.choice()
   - Cryptographically random

3. All required environment variables:
   - Pre-populated with sensible defaults
   - Marked as REPLACE where needed
   - Comments explain each variable

4. File permissions:
   - chmod 600: Only owner can read
   - Prevents accidental exposure

Why this approach:

1. Secure by default:
   ✅ No weak passwords
   ✅ Cryptographically secure randomness
   ✅ File permissions locked down

2. Audit trail:
   ✅ Comments show what was generated
   ✅ Timestamp of creation
   ✅ Environment name in file

3. Easy customization:
   ✅ Template with placeholders
   ✅ User edits specific lines
   ✅ Other values left as default
```

### Documentation Directory

#### `docs/DEPLOYMENT.md` (6.6K, 302 lines)
```
Sections:
1. Overview: Architecture explanation
2. Quick Start: 3 steps to deploy
3. Platform-specific: Render, Vercel, AWS, Azure
4. Architecture Details: Each service explained
5. Monitoring: Health checks, logs, metrics
6. Troubleshooting: Common issues and solutions
7. Scaling: Horizontal and vertical scaling
8. Backup & Recovery: Disaster recovery procedures
9. Maintenance: Regular maintenance tasks

Rationale:
✅ Platform coverage: Users on different clouds
✅ Detailed troubleshooting: Saves support time
✅ Operations focus: Day-2 operations guidance
✅ Self-service: Users can solve own issues
```

#### `docs/ENVIRONMENT.md` (5.5K, Environmental Variables)
```
Sections:
1. Required variables (app, backend, database, auth)
2. Optional variables (AI, email, caching)
3. Production checklist (8 sections)
4. Example production .env file
5. Platform-specific guidance

Why comprehensive:
✅ Single source of truth for config
✅ Explains what each variable does
✅ Shows example values
✅ Prevents configuration mistakes
```

#### `docs/SECURITY.md` (9.8K, 466 lines)
```
Sections:
1. Secrets Management: JWT, passwords, storage
2. Database Security: Hardening, access control
3. API Security: HTTPS, CORS, rate limiting
4. Container Security: Non-root, scanning, registry
5. Network Architecture: Firewall rules, isolation
6. Monitoring & Logging: Audit trails, alerts
7. Incident Response: Procedures and playbooks
8. Compliance: Data protection, auditing

Why needed:
✅ Production security requirements
✅ Prevents common vulnerabilities
✅ Meets compliance requirements (GDPR, etc.)
✅ Checklist ensures nothing missed
```

#### `docs/OPTIMIZATION.md` (8.1K, 394 lines)
```
Sections:
1. Database: Indexing, pooling, queries
2. Redis: Memory management, expiration
3. API: Async operations, caching
4. Celery: Worker tuning, task optimization
5. Frontend: Bundle optimization, caching
6. Monitoring: Metrics collection
7. Load testing: Locust, pgbench
8. Benchmarks: Configurations for different sizes

Why important:
✅ Production performance
✅ Cost optimization (less resources needed)
✅ User experience (faster responses)
✅ Scalability foundation
```

#### `docs/PRODUCTION_CHECKLIST.md` (7.6K, 300 lines)
```
Sections:
1. Security checks (15 items)
2. Infrastructure (25+ items)
3. Monitoring (15+ items)
4. Backup & DR (10+ items)
5. Configuration (15+ items)
6. Testing (40+ items)
7. Platform-specific (Render, AWS, Azure)
8. Approval sign-off
9. Post-deployment

Why checklist:
✅ Prevents human error
✅ Ensures nothing forgotten
✅ Sign-off for compliance
✅ Training for new ops
```

---

## Component Deep Dives

### PostgreSQL Database Layer

#### Connection Architecture
```python
# Pydantic settings manages connection
class Settings:
    DATABASE_URL: str  # postgresql+psycopg://user:pass@host:port/db
    
# FastAPI dependency provides session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Used in endpoints
@app.get("/predictions")
def get_predictions(db: Session = Depends(get_db)):
    return db.query(Prediction).all()
```

**Why this pattern:**
- Session per request: Thread safety, clean separation
- Dependency injection: Easy to mock, test, or swap
- Context manager: Ensures cleanup (close) always happens
- Connection pooling: SQLAlchemy automatically pools

#### Data Persistence Strategy
```
What's stored:
1. User accounts (users table)
2. Predictions (predictions table with timestamps)
3. Uploads (upload_data with S3/filesystem references)
4. Models (model_registry with versions)
5. Alerts (automation_alerts for monitoring)
6. Workflows (workflow_history for audit trail)

Why PostgreSQL specifically:
✅ ACID: Transactions ensure consistency
✅ Relationships: Foreign keys enforce data integrity
✅ Indexes: Fast queries on frequently searched columns
✅ JSON: Flexible schema for predictions with varying features
✅ Scalability: Read replicas for high read volumes

Schema design principles:
✅ Normalized (reduce redundancy)
✅ Indexed (frequently queried columns)
✅ Timestamped (audit trail)
✅ Versioned (model versions tracked)
```

### Redis Cache Layer

#### Dual-Purpose Architecture
```python
# Purpose 1: Caching
redis_client.setex('prediction_cache:123', 3600, json.dumps(data))
cached = redis_client.get('prediction_cache:123')

# Purpose 2: Message Queue (Celery)
# Celery uses Redis as broker automatically
@celery_app.task
def train_model():
    # Celery automatically queues this via Redis
    pass

# Purpose 3: Session Storage
redis_client.setex(f'session:{user_id}', 3600, jwt_token)
```

**Why Redis for both:**
- Single service: Simpler DevOps
- Fast: Sub-millisecond latency
- Flexible: Multiple data types (strings, lists, hashes)
- Scalable: Clustering for high volume

#### Memory Management
```yaml
# docker-compose.prod.yml
redis:
  command: redis-server --maxmemory 512mb --maxmemory-policy allkeys-lru
```

**What this means:**
- maxmemory 512mb: Don't use more than 512MB RAM
- allkeys-lru: When full, evict least-recently-used keys
- Prevents runaway memory growth
- Old cache entries automatically cleaned

### Celery Background Job System

#### Task Flow
```
1. FastAPI endpoint receives request
2. Instead of processing now:
   task.apply_async(args=[...])  # Queue to Redis
3. Redis stores task in queue
4. Celery worker picks up task from queue
5. Worker executes task_function()
6. Result stored in Redis (result backend)
7. Frontend can poll for result completion

Example:
- User uploads CSV file
- API queues: process_upload.apply_async(file_id=123)
- Returns immediately to user
- Worker processes file (could take minutes)
- API provides progress endpoint for UI
```

#### Task Scheduling (Celery Beat)
```
Periodic tasks defined:

1. Retrain models
   - Cron: 0 2 * * * (2 AM daily)
   - Job: train_models.apply_async()
   - Duration: Could be 1-2 hours

2. Generate reports
   - Cron: 0 4 * * * (4 AM daily)
   - Job: generate_daily_reports.apply_async()

3. Monitor predictions
   - Cron: */15 * * * * (every 15 minutes)
   - Job: check_prediction_drift.apply_async()
   - Detects if model performance degraded

Why schedule tasks:
✅ Don't block user requests
✅ Heavy computations at night (off-peak)
✅ Automated without manual intervention
✅ Scalable: Multiple workers handle tasks
```

### Frontend Architecture

#### React Component Hierarchy
```
App (root)
├── Router
│   ├── DashboardPage
│   │   ├── DashboardShell (layout)
│   │   │   ├── Sidebar (navigation)
│   │   │   └── MainContent
│   │   │       ├── MetricCards (KPIs)
│   │   │       ├── DashboardCharts
│   │   │       │   ├── AreaChart
│   │   │       │   ├── BarChart
│   │   │       │   ├── PieChart
│   │   │       │   └── ...
│   │   │       └── AIInsights (Gemini integration)
│   ├── PredictionsPage
│   ├── UploadsPage
│   └── ...
```

**Design decisions:**

1. **Custom hooks for data:**
   ```typescript
   const useAnalyticsDashboard = () => {
       // Aggregates 8 API endpoints
       // Returns loading, error, data states
       // Single source of truth for dashboard
   }
   ```
   Why: Separates data logic from UI logic

2. **Reusable components:**
   - MetricCard: Configurable tone (good/warning/critical)
   - SectionPanel: Consistent layout for sections
   - DashboardCharts: Multiple chart types
   Why: DRY principle, consistent UX, easier testing

3. **Responsive design with TailwindCSS:**
   ```jsx
   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
       {/* 1 col mobile, 2 cols tablet, 4 cols desktop */}
   </div>
   ```
   Why: Works on all device sizes

---

## System Interconnections

### Data Flow: Creating a Prediction

```
1. User uploads file
   POST /api/v1/uploads/upload
   ↓
2. Backend validates file
   ├─ Size check
   ├─ Format check
   └─ Stores in storage/uploads/
   ↓
3. Backend queues task
   process_upload.apply_async(file_id=123)
   → Sends message to Redis queue
   ↓
4. Celery worker picks up task
   Runs: def process_upload(file_id)
   ├─ Read file from storage
   ├─ Parse features
   ├─ Load ML model from PostgreSQL
   ├─ Generate predictions
   └─ Store results in PostgreSQL
   ↓
5. Frontend polls progress
   GET /api/v1/uploads/123
   → Returns: {"status": "completed", "predictions": [...]}
   ↓
6. Dashboard displays results
   DashboardPage renders predictions
   → Uses DashboardCharts to visualize
```

### Security Flow: Authentication

```
1. User submits credentials
   POST /api/v1/auth/login
   {email, password}
   ↓
2. Backend validates
   ├─ Query PostgreSQL for user
   ├─ Hash provided password
   ├─ Compare with stored hash
   └─ If valid, generate JWT token
   ↓
3. JWT token created
   Header: user_id, exp (expiration)
   Payload: roles, permissions
   Signature: signed with JWT_SECRET_KEY
   ↓
4. Token stored in Redis
   KEY: session:user_123
   VALUE: jwt_token
   TTL: 1 hour
   ↓
5. Frontend stores token
   localStorage.setItem('auth_token', jwt_token)
   ↓
6. Each API request includes token
   Authorization: Bearer eyJhbGc...
   ↓
7. Backend validates token
   ├─ Check signature (using JWT_SECRET_KEY)
   ├─ Check expiration
   ├─ Check in Redis (not revoked)
   └─ If valid, process request
```

### Performance Flow: Caching

```
1. User requests metrics
   GET /api/v1/predictions/metrics
   ↓
2. Backend checks Redis cache
   cached = redis.get('metrics_cache')
   ↓
3. Cache hit?
   YES → Return cached data (< 1ms)
   NO → Calculate metrics (could take 5s)
       → Store in Redis (5 min TTL)
       → Return to user
   ↓
4. Result benefits:
   ✅ First request: 5 seconds
   ✅ Subsequent requests: < 1ms
   ✅ Scale: 1000 requests = 1 calculation
```

### Error Handling Flow

```
1. Frontend makes request
   fetch('/api/v1/predictions/123')
   ↓
2. Network error?
   Try: Retry with exponential backoff
   Catch: Show "Network error" to user
   ↓
3. Server returns error
   API responds: {error: "Model not found", status: 404}
   ↓
4. Frontend handles error
   if (response.status === 404) {
       showNotification("Prediction not found");
   } else if (response.status === 500) {
       showNotification("Server error, try again later");
   }
   ↓
5. Backend logging
   logger.error("Prediction not found", extra={
       user_id: user.id,
       prediction_id: 123,
       timestamp: now()
   })
   ↓
6. Error aggregation
   Logs sent to CloudWatch/Datadog
   Alert triggered if error rate too high
```

---

## Design Patterns & Rationale

### 1. Dependency Injection Pattern
```python
# FastAPI style
@app.get("/predictions")
def get_predictions(
    db: Session = Depends(get_db),
    redis: Redis = Depends(get_redis),
    auth: User = Depends(get_current_user)
):
    # Database, Redis, auth all provided
    pass

Why:
✅ Decoupled: Function doesn't create dependencies
✅ Testable: Easy to inject mocks
✅ Flexible: Switch implementations (e.g., test vs prod DB)
✅ Clean: Clear dependencies visible in signature
```

### 2. Service Layer Pattern
```python
# API Layer (request/response)
@app.post("/predictions")
def create_prediction(request: PredictionRequest):
    # Call service layer
    return PredictionService.create(request)

# Service Layer (business logic)
class PredictionService:
    @staticmethod
    def create(request):
        # Complex logic here
        # Access database, models, etc.
        pass

# Data Layer (database)
class PredictionRepository:
    def save(self, prediction):
        db.add(prediction)
        db.commit()

Why:
✅ Separation of concerns
✅ Testable: Mock service in tests
✅ Reusable: Same service for API, CLI, etc.
✅ Maintainable: Business logic isolated
```

### 3. Async/Await for Concurrency
```python
# FastAPI handles async naturally
@app.post("/predict")
async def predict(request: PredictionRequest):
    # While waiting for database, handle other requests
    predictions = await db.query(...)
    return predictions

Why:
✅ Single process handles 1000s of concurrent requests
✅ Non-blocking: Don't waste thread waiting on I/O
✅ Efficient: Threads are expensive (memory)
✅ Modern: Native async/await syntax
```

### 4. Event-Driven with Celery
```python
# FastAPI endpoint fires event
@app.post("/uploads")
def upload_file(file):
    task = process_upload.apply_async(args=[file_id])
    return {"task_id": task.id}

# Celery worker processes event
@celery_app.task
def process_upload(file_id):
    # Heavy computation
    model = load_model()
    predictions = model.predict(file_data)
    # Store results

Why:
✅ Scalable: Queue thousands of tasks
✅ Resilient: Retry failed tasks
✅ Distributed: Workers on multiple machines
✅ Decoupled: API and processing independent
```

### 5. Type Safety with TypeScript + Pydantic
```python
# Backend: Pydantic validates at API boundary
class PredictionRequest(BaseModel):
    features: dict
    model_id: int
    
    @validator('features')
    def features_not_empty(cls, v):
        if not v:
            raise ValueError('Features required')
        return v

# Frontend: TypeScript prevents bugs at compile time
interface Prediction {
    id: number;
    features: Record<string, number>;
    result: number;
}

Why:
✅ Validation at boundaries
✅ Type safety prevents runtime errors
✅ IDE autocomplete works perfectly
✅ Documentation through types
```

---

## Data Flow

### Request Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
│                    (React TypeScript)                         │
└────────────────────────┬────────────────────────────────────┘
                         │ fetch() HTTPS
                         ▼
        ┌────────────────────────────────────┐
        │        Nginx Reverse Proxy          │
        │   - Security headers                │
        │   - Compress response (gzip)        │
        │   - Route to backend                │
        └────────────────────┬───────────────┘
                             │
                             ▼
        ┌────────────────────────────────────┐
        │      FastAPI Backend (8000)         │
        │   - Receive request                 │
        │   - Route to endpoint               │
        │   - Dependency injection            │
        │   - Validate request (Pydantic)     │
        └────────┬────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
    ┌───────────┐   ┌────────────────┐
    │ PostgreSQL │   │ Redis (Cache)  │
    │   Query    │   │   Check cache  │
    │ Database   │   │   If miss →    │
    │   Results  │   │   Process &    │
    │            │   │   Cache        │
    └────────────┘   └────────────────┘
        │                 │
        └────────┬────────┘
                 │
        ┌────────▼──────────────────────┐
        │    Business Logic / ML Model   │
        │   - Process predictions       │
        │   - Generate insights         │
        │   - Format response           │
        └────────┬─────────────────────┘
                 │
        ┌────────▼──────────────────────┐
        │      Response (JSON)           │
        │   - Status code 200            │
        │   - Data                       │
        │   - Metadata                   │
        └────────┬─────────────────────┘
                 │ HTTPS
                 ▼
        ┌────────────────────────────────────┐
        │      Browser Receives Response      │
        │   - Parse JSON                     │
        │   - Update React state             │
        │   - Re-render components           │
        │   - Display to user                │
        └────────────────────────────────────┘
```

### Background Job Lifecycle

```
┌──────────────────────────────────────────┐
│   User Action (e.g., upload file)        │
│   POST /api/v1/uploads                   │
└────────────────┬─────────────────────────┘
                 │
        ┌────────▼──────────────────────┐
        │   FastAPI Endpoint             │
        │   - Validate upload            │
        │   - Store file to disk         │
        │   - Queue task to Redis        │
        │   - Return to user immediately │
        └────────┬─────────────────────┘
                 │ (asynchronous)
                 ▼
        ┌─────────────────────────────────┐
        │   Redis Task Queue              │
        │   [Task: process_upload_123]    │
        │   [Task: process_upload_124]    │
        │   [Task: process_upload_125]    │
        └────────┬──────────────────────┘
                 │ (worker pulls)
                 ▼
        ┌──────────────────────────────────┐
        │   Celery Worker 1                 │
        │   process_upload(file_id=123)    │
        │   - Load model                    │
        │   - Process file (5-10 min)       │
        │   - Store results in PostgreSQL   │
        │   - Store completion status       │
        └──────────────────────────────────┘
                 │
        ┌────────▼──────────────────────┐
        │   Frontend Polls Status         │
        │   GET /api/v1/uploads/123      │
        │   ✅ Completed: 100%           │
        │   Show results to user          │
        └────────────────────────────────┘
```

---

## Security Architecture

### Authentication & Authorization

```
1. JWT (JSON Web Token) Structure:
   ┌─────────────────────────────────────────┐
   │  Header: {"alg":"HS256","typ":"JWT"}    │
   │  Payload: {"user_id":123,"exp":1234567} │
   │  Signature: HMAC-SHA256(Header.Payload) │
   └─────────────────────────────────────────┘

2. Token Generation:
   - User logs in with email/password
   - Password hashed, compared with DB
   - If valid, JWT created with user_id and 1-hour expiration
   - Token stored in Redis (session tracking)
   - Sent to frontend

3. Token Validation (every request):
   - Frontend includes: Authorization: Bearer <token>
   - Backend verifies signature (uses JWT_SECRET_KEY)
   - Checks expiration time
   - Checks session still exists in Redis
   - If all pass, request processed

Why JWT + Redis combination:
✅ JWT: Stateless, can verify without database
✅ Redis: Can revoke tokens without DB hit
✅ Hybrid: Best of both worlds
```

### Network Isolation

```
┌────────────────────────────────────────────┐
│            Internet (Public)               │
│  Untrusted connections from anywhere       │
└──────────────────┬─────────────────────────┘
                   │
        ┌──────────▼──────────┐
        │   Nginx (Port 80)   │
        │   Public facing     │
        │   Security headers  │
        └──────────┬──────────┘
                   │
    ┌──────────────────────────────────────┐
    │   Docker Bridge Network (Private)    │
    │   sentinelml-network                 │
    │   Only containers can access         │
    │                                      │
    │  ┌────────────┐  ┌──────────────┐   │
    │  │ Backend    │  │ PostgreSQL   │   │
    │  │ (port 8000)│  │ (port 5432)  │   │
    │  └────────────┘  └──────────────┘   │
    │                                      │
    │  ┌─────────────┐  ┌──────────────┐   │
    │  │ Redis       │  │ Celery       │   │
    │  │ (port 6379) │  │ Worker       │   │
    │  └─────────────┘  └──────────────┘   │
    │                                      │
    └──────────────────────────────────────┘

Access rules:
- PostgreSQL: Only from backend (private network)
- Redis: Only from backend, workers (private network)
- Nginx: From internet (public)
- Backend: From Nginx only (internal, no direct internet)

Why this architecture:
✅ Defense in depth: Multiple layers
✅ Principle of least privilege: Services only access what needed
✅ No direct internet access to database
✅ No direct internet access to cache
```

### Secrets Management

```
Secrets (NEVER committed):
- JWT_SECRET_KEY: Signing key for JWTs
- POSTGRES_PASSWORD: Database password
- GEMINI_API_KEY: Google API key
- SMTP_PASSWORD: Email password

Where they go:
1. Generated by setup-env.sh
2. Stored in .env.production (file permissions: 600)
3. Loaded into environment variables by Docker
4. Available to application at runtime
5. NOT in Docker image (images are versioned)
6. NOT in logs (explicitly filtered)
7. NOT in error messages (caught and sanitized)

Why this approach:
✅ Secrets outside of code/images
✅ Easy to rotate (change .env, restart)
✅ Environment-specific (prod != staging)
✅ Access controlled (file permissions)
✅ No accidental commits (gitignore)

Best practice (in future):
- Use secret manager (AWS Secrets Manager, HashiCorp Vault)
- Rotate automatically
- Audit access logs
- Encrypt secrets at rest
```

---

## Performance Architecture

### Query Optimization

```
Problem: Dashboard loads 8 different API endpoints
Original: Sequential requests = 8 * 200ms = 1.6 seconds

Solution: Parallel requests
const [results] = await Promise.allSettled([
    getPredictionMetrics(),
    listUploads(),
    getAutomationStatus(),
    getWorkflowHistory(),
    getAlerts(),
    getAutomationReports(),
    getExplanationLogs(),
    getHealth()
])
Result: 1 * 200ms = 200ms total ✅

Why:
✅ Network parallelism: All requests simultaneous
✅ 8x faster dashboard loading
✅ Better UX: Data appears faster
✅ Still fails gracefully if one endpoint errors
```

### Caching Strategy

```
Types of caching:

1. Browser Cache (Frontend):
   - Static assets (JS, CSS): 1 year
   - HTTP caching headers: Cache-Control
   - User doesn't re-download on page refresh

2. Redis Cache (Backend):
   - Prediction metrics: 5 min TTL
   - Model statistics: 1 hour TTL
   - User sessions: 1 hour TTL
   - API responses: 5-60 min depending on data

3. Database Cache (PostgreSQL):
   - Query result cache (implicit)
   - Index caching (buffer pool)

4. CPU Cache (Hardware):
   - L1, L2, L3 CPU caches
   - Automatically managed

Cache invalidation strategies:
✅ Time-based (TTL): Stale data is acceptable
✅ Event-based: When data changes, clear cache
✅ Manual: Admin clears cache when needed

Why:
✅ Reduce database load
✅ Faster response times
✅ Lower infrastructure costs
✅ Better scalability
```

### Concurrency Model

```
Frontend (Browser):
- JavaScript Event Loop (single-threaded)
- Async/await for non-blocking I/O
- Can handle 1000s of "concurrent" requests
- Actually sequential but doesn't wait (async)

Backend (FastAPI):
- Async/await on single process
- ASGI server (Uvicorn) handles multiple connections
- 4 Uvicorn workers = 4 processes
- Each process can handle multiple async requests
- Total: Can handle 4000s+ concurrent connections

Database (PostgreSQL):
- Max connections: 200 (configured)
- Connection pooling: SQLAlchemy reuses connections
- Prevents exhaustion

Cache (Redis):
- Single-threaded
- Extremely fast (< 1ms)
- Scales to millions of operations/second

Celery Workers:
- Multiple worker processes
- Each processes one task at a time
- 4 workers = 4 tasks simultaneously
- Could add 100+ workers for massive scale

Why this design:
✅ Efficient: Async handles I/O efficiently
✅ Scalable: Can add more workers/processes
✅ Maintainable: Simple to understand
✅ Cost-effective: Small machines can handle lots of load
```

### Resource Monitoring

```
Docker Compose health checks:

1. PostgreSQL:
   Command: pg_isready -U sentinelml
   Interval: 10 seconds
   Timeout: 5 seconds
   Retries: 5 (= 50 sec total to fail)

2. Redis:
   Command: redis-cli ping
   Interval: 10 seconds
   Timeout: 5 seconds
   Retries: 5

3. Backend:
   Command: curl http://localhost:8000/api/v1/health
   Returns JSON with database + redis latency
   Used to detect degradation

4. Frontend:
   Command: curl http://localhost/
   Returns HTML if healthy
   Simple but effective

Why:
✅ Automatic detection of failures
✅ Docker can restart unhealthy containers
✅ Load balancer can remove unhealthy instance
✅ Alerts can trigger on repeated failures
✅ Ops knows about issues before users do
```

---

## Summary: Why This Architecture?

### Principles Applied

1. **SEPARATION OF CONCERNS**
   - Frontend (UI), Backend (API), Database (persistence)
   - Each can scale independently
   - Each can be updated independently

2. **FAIL FAST, FAIL GRACEFULLY**
   - Health checks detect failures immediately
   - Async jobs retry automatically
   - Frontend handles API errors gracefully
   - Partial failures don't break entire system

3. **SECURITY BY DEFAULT**
   - Non-root users in containers
   - Network isolation between services
   - Secrets outside of code
   - JWT + session validation
   - Security headers in responses

4. **SCALABILITY**
   - Horizontal: Add more workers/instances
   - Vertical: Give instances more resources
   - Database: Connection pooling, read replicas
   - Cache: Reduces load on database
   - Async: Doesn't block on long operations

5. **OPERATIONAL EXCELLENCE**
   - Single deploy script for all environments
   - Automated backups
   - Health checks and monitoring
   - Clear error messages
   - Comprehensive documentation

### Trade-offs Made

| Choice | Benefit | Trade-off |
|--------|---------|-----------|
| Docker Compose | Simple, familiar | Not as powerful as Kubernetes |
| Single-machine deployment | Easier to start | Limited horizontal scaling |
| Redis for both cache + queue | Simpler ops | Potential resource contention |
| 4 Uvicorn workers | Reasonable default | May need tuning for workload |
| Nginx reverse proxy | Efficient, battle-tested | One extra layer of abstraction |
| PostgreSQL | Reliable, ACID | Not ideal for NoSQL use cases |
| Celery + Beat | Flexible, distributed | More complex than simple task queue |

### Why NOT Used

**Why not Kubernetes?**
- Overkill for single-machine initial deployment
- Steeper learning curve
- More operational complexity
- Can migrate if needed later

**Why not GraphQL?**
- REST is simpler for most use cases
- Smaller payload requirements
- Less complexity in frontend

**Why not Vue?**
- React has larger ecosystem
- Easier to hire React developers
- More mature tooling

**Why not MongoDB?**
- PostgreSQL ACID guarantees are critical
- Relational schema fits data model
- PostgreSQL JSON support for flexibility

**Why not Lambda/Serverless?**
- Cold starts add latency
- Limited customization
- Not cost-effective for continuous workloads
- Doesn't fit batch processing (model training)

---

## Conclusion

This architecture provides:

✅ **Reliability**: Health checks, redundancy, backups  
✅ **Performance**: Caching, async operations, optimization  
✅ **Security**: Isolation, authentication, secrets management  
✅ **Scalability**: Async jobs, cache layers, parallel processing  
✅ **Maintainability**: Clean separation, comprehensive docs  
✅ **Cost-efficiency**: Doesn't require expensive infrastructure  
✅ **Operational Excellence**: Automated deployment, clear procedures  

It's production-ready and can support thousands of users while remaining easy to understand and maintain.

---

**For questions or clarifications, refer to:**
- QUICKSTART.md - Step-by-step deployment
- DEPLOYMENT.md - Detailed operations guide
- SECURITY.md - Security hardening
- OPTIMIZATION.md - Performance tuning
- API Documentation - http://localhost:8000/docs
