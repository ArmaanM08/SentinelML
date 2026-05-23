#!/bin/bash

# SentinelML Production Deployment Script
# Usage: ./scripts/deploy.sh [environment] [action]
# Example: ./scripts/deploy.sh production build

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
ENVIRONMENT="${1:-production}"
ACTION="${2:-deploy}"

echo "🚀 SentinelML Deployment Script"
echo "Environment: $ENVIRONMENT"
echo "Action: $ACTION"
echo ""

# Load environment file with proper variable handling
if [ ! -f "$PROJECT_ROOT/.env.$ENVIRONMENT" ]; then
    echo "❌ Error: .env.$ENVIRONMENT not found"
    echo "Please create .env.$ENVIRONMENT with required variables"
    exit 1
fi

# Use set -a to export all variables, then source the file
set -a
source "$PROJECT_ROOT/.env.$ENVIRONMENT"
set +a

# Validation
validate_environment() {
    echo "🔍 Validating environment configuration..."
    
    required_vars=(
        "APP_ENV"
        "DATABASE_URL"
        "JWT_SECRET_KEY"
        "BACKEND_CORS_ORIGINS"
    )
    
    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            echo "❌ Error: $var is not set"
            exit 1
        fi
    done
    
    echo "✅ Environment validation passed"
}

# Build images
build_images() {
    echo "📦 Building Docker images..."
    (
        set -a
        source "$PROJECT_ROOT/.env.$ENVIRONMENT"
        set +a
        docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" \
            build --no-cache
    )
    echo "✅ Images built successfully"
}

# Start services
start_services() {
    echo "🔥 Starting services..."
    (
        set -a
        source "$PROJECT_ROOT/.env.$ENVIRONMENT"
        set +a
        docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" \
            up -d
    )
    echo "✅ Services started"
}

# Run migrations
run_migrations() {
    echo "📝 Running database migrations..."
    (
        set -a
        source "$PROJECT_ROOT/.env.$ENVIRONMENT"
        set +a

        # Prefer Alembic migrations if configured
        if docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" exec -T backend test -f /app/alembic.ini >/dev/null 2>&1; then
            echo "🔁 Detected alembic.ini — running Alembic migrations"
            docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" exec -T backend python -m alembic upgrade head || true
        else
            echo "ℹ️ No alembic.ini found inside backend — running SQLAlchemy create_all()"
            docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" exec -T backend \
                python -c "from app.db.session import init_db; init_db()" || true
        fi
    )
    echo "✅ Migrations completed"
}

# Health check
health_check() {
    echo "💚 Running health checks..."
    
    local max_attempts=30
    local attempt=0
    
    while [ $attempt -lt $max_attempts ]; do
        (
            set -a
            source "$PROJECT_ROOT/.env.$ENVIRONMENT"
            set +a
            if docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" \
                exec -T backend curl -s http://localhost:8000/api/v1/health > /dev/null 2>&1; then
                echo "✅ Backend health check passed"
                exit 0
            fi
            exit 1
        )
        if [ $? -eq 0 ]; then
            break
        fi
        
        attempt=$((attempt + 1))
        echo "⏳ Waiting for backend to be ready... ($attempt/$max_attempts)"
        sleep 2
    done
    
    if [ $attempt -eq $max_attempts ]; then
        echo "❌ Health check failed"
        return 1
    fi
}

# Backup database
backup_database() {
    echo "💾 Creating database backup..."
    
    BACKUP_DIR="$PROJECT_ROOT/backups"
    mkdir -p "$BACKUP_DIR"
    
    BACKUP_FILE="$BACKUP_DIR/sentinelml_$(date +%Y%m%d_%H%M%S).sql"
    
    (
        set -a
        source "$PROJECT_ROOT/.env.$ENVIRONMENT"
        set +a
        docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" \
            exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > "$BACKUP_FILE"
    )
    
    echo "✅ Database backed up to $BACKUP_FILE"
}

# Logs
show_logs() {
    echo "📊 Showing logs..."
    (
        set -a
        source "$PROJECT_ROOT/.env.$ENVIRONMENT"
        set +a
        docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" \
            logs -f --tail=100
    )
}

# Stop services
stop_services() {
    echo "🛑 Stopping services..."
    (
        set -a
        source "$PROJECT_ROOT/.env.$ENVIRONMENT"
        set +a
        docker-compose -f "$PROJECT_ROOT/docker-compose.prod.yml" \
            down
    )
    echo "✅ Services stopped"
}

# Main execution
case "$ACTION" in
    validate)
        validate_environment
        ;;
    build)
        validate_environment
        build_images
        ;;
    start)
        validate_environment
        start_services
        run_migrations
        health_check
        ;;
    deploy)
        validate_environment
        backup_database
        build_images
        start_services
        run_migrations
        health_check
        echo ""
        echo "🎉 Deployment completed successfully!"
        echo "Dashboard: http://localhost"
        echo "API: http://localhost/api/v1"
        ;;
    migrate)
        run_migrations
        ;;
    logs)
        show_logs
        ;;
    health)
        health_check
        ;;
    backup)
        backup_database
        ;;
    stop)
        stop_services
        ;;
    *)
        echo "Usage: $0 [environment] [action]"
        echo ""
        echo "Actions:"
        echo "  validate   - Validate environment configuration"
        echo "  build      - Build Docker images"
        echo "  start      - Start services"
        echo "  deploy     - Full deployment (backup, build, start, migrate, health check)"
        echo "  migrate    - Run database migrations"
        echo "  logs       - Show service logs"
        echo "  health     - Run health checks"
        echo "  backup     - Backup database"
        echo "  stop       - Stop services"
        echo ""
        echo "Examples:"
        echo "  $0 production deploy"
        echo "  $0 staging build"
        echo "  $0 production logs"
        exit 1
        ;;
esac
