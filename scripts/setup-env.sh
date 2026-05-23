#!/bin/bash

# SentinelML Environment Setup Script
# Usage: ./scripts/setup-env.sh [environment]

set -e

ENVIRONMENT="${1:-production}"
ENV_FILE=".env.$ENVIRONMENT"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo "🔧 SentinelML Environment Setup"
echo "Environment: $ENVIRONMENT"
echo ""

# Generate secure random values
generate_secret() {
    python3 -c "import secrets; print(secrets.token_urlsafe(32))" 2>/dev/null || \
    openssl rand -base64 32
}

generate_password() {
    python3 -c "import secrets, string; chars = string.ascii_letters + string.digits + '@%'; print(''.join(secrets.choice(chars) for _ in range(24)))" 2>/dev/null || \
    openssl rand -base64 32 | tr -d '/+' | cut -c1-24
}

# Check if env file exists
if [ -f "$PROJECT_ROOT/$ENV_FILE" ]; then
    echo "⚠️  $ENV_FILE already exists"
    read -p "Do you want to overwrite it? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Keeping existing $ENV_FILE"
        exit 0
    fi
fi

# Generate secure values
JWT_SECRET=$(generate_secret)
DB_PASSWORD=$(generate_password)

# Create environment file with proper quoting
cat > "$PROJECT_ROOT/$ENV_FILE" << 'EOF'
# SentinelML Environment Configuration - production
# Generated: Thu May 14 21:30:00 IST 2026

# Application Settings
APP_NAME=SentinelML
APP_ENV=production
APP_DEBUG=false

# Backend Configuration
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000
BACKEND_CORS_ORIGINS="http://localhost:3000,http://localhost"

# Database Configuration
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=sentinelml
POSTGRES_USER=sentinelml
POSTGRES_PASSWORD="REPLACE_WITH_DB_PASSWORD"
DATABASE_URL="postgresql+psycopg://sentinelml:REPLACE_WITH_DB_PASSWORD@postgres:5432/sentinelml"

# Authentication
JWT_SECRET_KEY="REPLACE_WITH_JWT_SECRET"
JWT_ALGORITHM=HS256
JWT_EXPIRATION_MINUTES=60

# File Upload Configuration
UPLOAD_STORAGE_DIR=storage/uploads
PROCESSED_STORAGE_DIR=storage/processed
UPLOAD_MAX_BYTES=26214400

# AI/Gemini Configuration
GEMINI_API_KEY="not_configured"
GEMINI_MODEL=gemini-1.5-flash
GEMINI_TEMPERATURE=0.4
GEMINI_CACHE_TTL_MINUTES=1440

# Redis Configuration
REDIS_URL="redis://redis:6379/0"
REDIS_PORT=6379

# Celery & Automation Configuration
CELERY_BROKER_URL="redis://redis:6379/0"
CELERY_RESULT_BACKEND="redis://redis:6379/1"
AUTOMATION_TIMEZONE=UTC
AUTOMATION_RETRAIN_CRON="0 2 * * *"
AUTOMATION_REPORT_CRON="0 4 * * *"
AUTOMATION_MONITOR_CRON="*/15 * * * *"
AUTOMATION_ALERT_THRESHOLD=0.75

# Email Configuration
SMTP_HOST="not_configured"
SMTP_PORT=587
SMTP_USERNAME="not_configured"
SMTP_PASSWORD="not_configured"
SMTP_FROM_ADDRESS=alerts@sentinelml.local
ALERT_RECIPIENTS="not_configured"

# Frontend Configuration
VITE_API_BASE_URL="http://localhost:8000/api/v1"
FRONTEND_PORT=80
EOF

# Now replace placeholders with actual values
sed -i "" "s|REPLACE_WITH_DB_PASSWORD|$DB_PASSWORD|g" "$PROJECT_ROOT/$ENV_FILE"
sed -i "" "s|REPLACE_WITH_JWT_SECRET|$JWT_SECRET|g" "$PROJECT_ROOT/$ENV_FILE"

chmod 600 "$PROJECT_ROOT/$ENV_FILE"

echo ""
echo "✅ Environment file created: $ENV_FILE"
echo ""
echo "📋 Generated Credentials:"
echo "   Database Password: $DB_PASSWORD"
echo "   JWT Secret: $JWT_SECRET"
echo ""
echo "⚠️  IMPORTANT for production:"
echo "   1. Update BACKEND_CORS_ORIGINS with your frontend domain"
echo "   2. Configure GEMINI_API_KEY if using AI features"
echo "   3. Configure SMTP settings for email alerts"
echo "   4. Update POSTGRES_PASSWORD and JWT_SECRET_KEY manually if needed"
echo "   5. Change POSTGRES_HOST to your database server"
echo "   6. Change REDIS_URL to your Redis server"
echo ""
echo "📝 Next steps:"
echo "   1. Edit $ENV_FILE and set your specific configuration"
echo "   2. Run: ./scripts/deploy.sh $ENVIRONMENT build"
echo "   3. Run: ./scripts/deploy.sh $ENVIRONMENT deploy"
