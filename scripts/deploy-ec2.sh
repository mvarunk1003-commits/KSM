#!/usr/bin/env bash
# =============================================================================
# Kolar Sringeri SriShankara Mutt — Direct Deployment to AWS EC2 via Private PEM Key
# Usage: ./scripts/deploy-ec2.sh <PATH_TO_PEM_KEY> <EC2_PUBLIC_IP_OR_DNS> [SSH_USER] [--migrate]
# Example: ./scripts/deploy-ec2.sh ~/.ssh/ksm-mumbai.pem 15.206.128.103 ec2-user
# =============================================================================

set -euo pipefail

PEM_KEY="${1:-}"
EC2_HOST="${2:-}"
SSH_USER="ec2-user"
RUN_MIGRATION="false"

for arg in "${@:3}"; do
    if [ "$arg" = "--migrate" ]; then
        RUN_MIGRATION="true"
    else
        SSH_USER="$arg"
    fi
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
DEPLOY_DIR="/home/${SSH_USER}/ksm-app"

if [ -z "$PEM_KEY" ] || [ -z "$EC2_HOST" ]; then
    echo "Usage: $0 <PATH_TO_PEM_KEY> <EC2_PUBLIC_IP_OR_DNS> [SSH_USER] [--migrate]"
    echo "Example: $0 ./keys/ksm-ec2.pem 15.206.128.103 ec2-user"
    exit 1
fi

if [ ! -f "$PEM_KEY" ]; then
    echo "Error: Private PEM key file not found at: $PEM_KEY"
    exit 1
fi

chmod 400 "$PEM_KEY"

echo "=================================================================="
echo "   Deploying KSM Stack to AWS EC2 (ap-south-1 Mumbai)"
echo "   Host: $EC2_HOST ($SSH_USER)"
echo "   PEM Key: $PEM_KEY"
echo "=================================================================="

cd "$REPO_ROOT"

echo "Building React frontend production bundle..."
(cd frontend && npm run build)

SSH_OPTS=(-i "$PEM_KEY" -o StrictHostKeyChecking=no)
REMOTE="${SSH_USER}@${EC2_HOST}"

echo "Creating remote application directories..."
ssh "${SSH_OPTS[@]}" "$REMOTE" "mkdir -p ${DEPLOY_DIR}/backend/db ${DEPLOY_DIR}/backend/scripts ${DEPLOY_DIR}/backend/data ${DEPLOY_DIR}/frontend/public ${DEPLOY_DIR}/pgadmin"

echo "Copying Docker and Database configurations..."
scp "${SSH_OPTS[@]}" docker-compose.yml "${REMOTE}:${DEPLOY_DIR}/docker-compose.yml"
scp "${SSH_OPTS[@]}" backend/db/schema.sql "${REMOTE}:${DEPLOY_DIR}/backend/db/schema.sql"
scp "${SSH_OPTS[@]}" pgadmin/servers.json "${REMOTE}:${DEPLOY_DIR}/pgadmin/servers.json"

echo "Syncing backend code..."
scp "${SSH_OPTS[@]}" -r backend/package.json backend/package-lock.json backend/server.js backend/Dockerfile backend/.dockerignore backend/config backend/routes backend/services backend/scripts "${REMOTE}:${DEPLOY_DIR}/backend/"

echo "Syncing frontend production bundle and Nginx config..."
scp "${SSH_OPTS[@]}" -r frontend/Dockerfile frontend/nginx.conf frontend/.dockerignore frontend/build "${REMOTE}:${DEPLOY_DIR}/frontend/"
if [ -d "frontend/public/assets" ]; then
    scp "${SSH_OPTS[@]}" -r frontend/public/assets "${REMOTE}:${DEPLOY_DIR}/frontend/public/"
fi

if [ "$RUN_MIGRATION" = "true" ]; then
    echo "Uploading local JSON seed data..."
    scp "${SSH_OPTS[@]}" -r backend/data/* "${REMOTE}:${DEPLOY_DIR}/backend/data/"
fi

echo "Starting Docker containers (Frontend + Backend + PostgreSQL 16 + pgAdmin 4)..."
ssh "${SSH_OPTS[@]}" "$REMOTE" "cd ${DEPLOY_DIR} && docker compose up -d --build && sleep 8"

if [ "$RUN_MIGRATION" = "true" ]; then
    echo "Running PostgreSQL Data Migration..."
    ssh "${SSH_OPTS[@]}" "$REMOTE" "cd ${DEPLOY_DIR} && docker exec ksm-backend node scripts/migrate-to-pg.js"
fi

echo "Checking Service Health..."
ssh "${SSH_OPTS[@]}" "$REMOTE" "curl -sf http://localhost/api/health || curl -sf http://localhost:5000/api/health || true"

echo ""
echo "=================================================================="
echo "DEPLOYMENT COMPLETE!"
echo "Frontend URL:     http://${EC2_HOST}/"
echo "Backend API URL:  http://${EC2_HOST}/api"
echo "Health Endpoint:  http://${EC2_HOST}/api/health"
echo "=================================================================="
